/**
 * Chat Performance Integration Tests
 * 
 * Tests performance and scalability of chat database operations.
 * Validates that the system can handle:
 * - Large numbers of conversations
 * - Large numbers of messages
 * - Concurrent operations
 * - Query performance
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { conversationRepository, messageRepository } from '../data/firestore';
import {
  createTestUser,
  createTestCustomer,
  createTestConversationData,
  createTestMessageData,
  delayBetweenOperations,
} from '../test-utils/firestoreHelpers';
import type { User, Customer, Conversation } from '../types/chat.types';

describe('Chat Performance Tests', () => {
  let testUser: User;
  let testCustomer: Customer;

  beforeEach(async () => {
    testCustomer = createTestCustomer();
    testUser = createTestUser(testCustomer.id);
  });

  describe('Conversation Load Tests', () => {
    it('should handle creating 50 conversations', async () => {
      const startTime = Date.now();
      const conversations: Conversation[] = [];

      // Create 50 conversations
      for (let i = 0; i < 50; i++) {
        const conv = await conversationRepository.createConversation(
          createTestConversationData(
            testUser.userId,
            testCustomer.id,
            { title: `Performance Test Conversation ${i + 1}` }
          )
        );
        conversations.push(conv);
      }

      const duration = Date.now() - startTime;

      expect(conversations).toHaveLength(50);
      console.log(`✅ Created 50 conversations in ${duration}ms (${(duration / 50).toFixed(1)}ms avg per conversation)`);

      // Performance assertion: Should complete in reasonable time
      // Average: < 100ms per conversation
      expect(duration).toBeLessThan(5000); // 5 seconds total
    });

    it('should handle querying 50 conversations', async () => {
      // Create 50 conversations first
      for (let i = 0; i < 50; i++) {
        await conversationRepository.createConversation(
          createTestConversationData(
            testUser.userId,
            testCustomer.id,
            { title: `Query Test ${i + 1}` }
          )
        );
      }

      // Measure query time
      const startTime = Date.now();
      const conversations = await conversationRepository.getUserConversations(
        testUser.userId,
        testCustomer.id
      );
      const duration = Date.now() - startTime;

      expect(conversations.length).toBeGreaterThanOrEqual(50);
      console.log(`✅ Queried ${conversations.length} conversations in ${duration}ms`);

      // Performance assertion: Should fetch in reasonable time
      expect(duration).toBeLessThan(500); // 500ms
    });

    it('should handle updating multiple conversations', async () => {
      // Create conversations
      const conversations: Conversation[] = [];
      for (let i = 0; i < 20; i++) {
        const conv = await conversationRepository.createConversation(
          createTestConversationData(testUser.userId, testCustomer.id)
        );
        conversations.push(conv);
        await delayBetweenOperations(5);
      }

      // Update all conversations
      const startTime = Date.now();
      await Promise.all(
        conversations.map((conv, i) =>
          conversationRepository.updateConversation(conv.id, {
            title: `Updated Title ${i + 1}`,
          })
        )
      );
      const duration = Date.now() - startTime;

      console.log(`✅ Updated 20 conversations in ${duration}ms`);
      expect(duration).toBeLessThan(2000); // 2 seconds
    });
  });

  describe('Message Load Tests', () => {
    let conversation: Conversation;

    beforeEach(async () => {
      conversation = await conversationRepository.createConversation(
        createTestConversationData(testUser.userId, testCustomer.id)
      );
    });

    it('should handle creating 100 messages', async () => {
      const startTime = Date.now();

      // Create 100 messages
      const messagePromises = [];
      for (let i = 0; i < 100; i++) {
        const promise = messageRepository.createMessage(
          createTestMessageData(
            conversation.id,
            testUser.userId,
            testCustomer.id,
            `Performance message ${i + 1}`,
            i % 2 === 0 ? 'user' : 'ai'
          )
        );
        messagePromises.push(promise);
      }

      const messages = await Promise.all(messagePromises);
      const duration = Date.now() - startTime;

      expect(messages).toHaveLength(100);
      console.log(`✅ Created 100 messages in ${duration}ms (${(duration / 100).toFixed(1)}ms avg per message)`);

      // Performance assertion
      expect(duration).toBeLessThan(10000); // 10 seconds
    });

    it('should handle querying 100 messages', async () => {
      // Create 100 messages first
      for (let i = 0; i < 100; i++) {
        await messageRepository.createMessage(
          createTestMessageData(
            conversation.id,
            testUser.userId,
            testCustomer.id,
            `Query test message ${i + 1}`
          )
        );
      }

      // Measure query time
      const startTime = Date.now();
      const messages = await messageRepository.getConversationMessages(
        conversation.id,
        testCustomer.id
      );
      const duration = Date.now() - startTime;

      expect(messages.length).toBe(100);
      console.log(`✅ Queried 100 messages in ${duration}ms`);

      // Performance assertion
      expect(duration).toBeLessThan(300); // 300ms
    });

    it('should handle pagination efficiently', async () => {
      // Create 50 messages
      for (let i = 0; i < 50; i++) {
        await messageRepository.createMessage(
          createTestMessageData(
            conversation.id,
            testUser.userId,
            testCustomer.id,
            `Pagination test ${i + 1}`
          )
        );
        await delayBetweenOperations(2);
      }

      // Query with limit (pagination)
      const startTime = Date.now();
      const recentMessages = await messageRepository.getRecentMessages(
        conversation.id,
        testCustomer.id,
        20
      );
      const duration = Date.now() - startTime;

      expect(recentMessages).toHaveLength(20);
      console.log(`✅ Retrieved 20 recent messages from 50 total in ${duration}ms`);

      // Should be faster than fetching all messages
      expect(duration).toBeLessThan(200); // 200ms
    });

    it('should handle counting messages efficiently', async () => {
      // Create messages
      for (let i = 0; i < 30; i++) {
        await messageRepository.createMessage(
          createTestMessageData(
            conversation.id,
            testUser.userId,
            testCustomer.id,
            `Count test ${i + 1}`
          )
        );
      }

      // Measure count query time
      const startTime = Date.now();
      const count = await messageRepository.countConversationMessages(
        conversation.id,
        testCustomer.id
      );
      const duration = Date.now() - startTime;

      expect(count).toBe(30);
      console.log(`✅ Counted 30 messages in ${duration}ms`);

      // Count should be very fast
      expect(duration).toBeLessThan(200); // 200ms
    });
  });

  describe('Multi-Conversation Performance', () => {
    it('should handle multiple conversations with messages', async () => {
      const startTime = Date.now();

      // Create 10 conversations, each with 10 messages
      for (let i = 0; i < 10; i++) {
        const conv = await conversationRepository.createConversation(
          createTestConversationData(
            testUser.userId,
            testCustomer.id,
            { title: `Conv ${i + 1}` }
          )
        );

        // Add 10 messages to each conversation
        for (let j = 0; j < 10; j++) {
          await messageRepository.createMessage(
            createTestMessageData(
              conv.id,
              testUser.userId,
              testCustomer.id,
              `Message ${j + 1} in Conv ${i + 1}`
            )
          );
        }
      }

      const duration = Date.now() - startTime;

      // Verify data
      const conversations = await conversationRepository.getUserConversations(
        testUser.userId,
        testCustomer.id
      );
      expect(conversations.length).toBeGreaterThanOrEqual(10);

      console.log(`✅ Created 10 conversations with 10 messages each in ${duration}ms`);
      expect(duration).toBeLessThan(15000); // 15 seconds
    });

    it('should handle concurrent reads efficiently', async () => {
      // Create test data
      const conversations: Conversation[] = [];
      for (let i = 0; i < 5; i++) {
        const conv = await conversationRepository.createConversation(
          createTestConversationData(testUser.userId, testCustomer.id)
        );
        conversations.push(conv);

        // Add messages
        for (let j = 0; j < 5; j++) {
          await messageRepository.createMessage(
            createTestMessageData(
              conv.id,
              testUser.userId,
              testCustomer.id,
              `Msg ${j + 1}`
            )
          );
        }
      }

      // Perform concurrent reads
      const startTime = Date.now();
      const readPromises = conversations.map(conv =>
        messageRepository.getConversationMessages(conv.id, testCustomer.id)
      );
      const results = await Promise.all(readPromises);
      const duration = Date.now() - startTime;

      expect(results).toHaveLength(5);
      results.forEach(messages => {
        expect(messages).toHaveLength(5);
      });

      console.log(`✅ Performed 5 concurrent message queries in ${duration}ms`);
      expect(duration).toBeLessThan(1000); // 1 second
    });
  });

  describe('Complex Query Performance', () => {
    it('should handle active conversation lookup efficiently', async () => {
      // Create multiple conversations, set one as active
      const conversations: Conversation[] = [];
      for (let i = 0; i < 20; i++) {
        const conv = await conversationRepository.createConversation(
          createTestConversationData(testUser.userId, testCustomer.id)
        );
        conversations.push(conv);
        await delayBetweenOperations(2);
      }

      // Set middle conversation as active
      await conversationRepository.setActiveConversation(
        conversations[10].id,
        testUser.userId,
        testCustomer.id
      );

      // Query active conversation
      const startTime = Date.now();
      const activeConv = await conversationRepository.getActiveConversation(
        testUser.userId,
        testCustomer.id
      );
      const duration = Date.now() - startTime;

      expect(activeConv?.id).toBe(conversations[10].id);
      console.log(`✅ Found active conversation among 20 in ${duration}ms`);

      // Should use index for fast lookup
      expect(duration).toBeLessThan(200); // 200ms
    });

    it('should handle first user message lookup efficiently', async () => {
      const conversation = await conversationRepository.createConversation(
        createTestConversationData(testUser.userId, testCustomer.id)
      );

      // Create messages with AI messages first
      await messageRepository.createMessage(
        createTestMessageData(conversation.id, testUser.userId, testCustomer.id, 'AI intro', 'ai')
      );
      await delayBetweenOperations(5);

      await messageRepository.createMessage(
        createTestMessageData(conversation.id, testUser.userId, testCustomer.id, 'User response', 'user')
      );
      await delayBetweenOperations(5);

      // Add more messages
      for (let i = 0; i < 10; i++) {
        await messageRepository.createMessage(
          createTestMessageData(
            conversation.id,
            testUser.userId,
            testCustomer.id,
            `Message ${i}`,
            i % 2 === 0 ? 'user' : 'ai'
          )
        );
        await delayBetweenOperations(2);
      }

      // Query first user message
      const startTime = Date.now();
      const firstUserMsg = await messageRepository.getFirstUserMessage(
        conversation.id,
        testCustomer.id
      );
      const duration = Date.now() - startTime;

      expect(firstUserMsg?.content).toBe('User response');
      console.log(`✅ Found first user message among 12 in ${duration}ms`);

      expect(duration).toBeLessThan(200); // 200ms
    });
  });

  describe('Stress Tests', () => {
    it('should handle rapid conversation switching', async () => {
      // Create conversations
      const conversations: Conversation[] = [];
      for (let i = 0; i < 10; i++) {
        const conv = await conversationRepository.createConversation(
          createTestConversationData(testUser.userId, testCustomer.id)
        );
        conversations.push(conv);
      }

      // Rapidly switch active conversation
      const startTime = Date.now();
      for (const conv of conversations) {
        await conversationRepository.setActiveConversation(
          conv.id,
          testUser.userId,
          testCustomer.id
        );
      }
      const duration = Date.now() - startTime;

      // Verify last one is active
      const activeConv = await conversationRepository.getActiveConversation(
        testUser.userId,
        testCustomer.id
      );
      expect(activeConv?.id).toBe(conversations[conversations.length - 1].id);

      console.log(`✅ Switched active conversation 10 times in ${duration}ms`);
      expect(duration).toBeLessThan(3000); // 3 seconds
    });

    it('should handle burst message creation', async () => {
      const conversation = await conversationRepository.createConversation(
        createTestConversationData(testUser.userId, testCustomer.id)
      );

      // Create 20 messages in rapid succession
      const startTime = Date.now();
      const promises = Array.from({ length: 20 }, (_, i) =>
        messageRepository.createMessage(
          createTestMessageData(
            conversation.id,
            testUser.userId,
            testCustomer.id,
            `Burst message ${i + 1}`
          )
        )
      );

      await Promise.all(promises);
      const duration = Date.now() - startTime;

      // Verify all messages created
      const messages = await messageRepository.getConversationMessages(
        conversation.id,
        testCustomer.id
      );
      expect(messages).toHaveLength(20);

      console.log(`✅ Created 20 messages in burst in ${duration}ms`);
      expect(duration).toBeLessThan(3000); // 3 seconds
    });
  });
});
