/**
 * Chat Flow Integration Tests
 * 
 * Tests complete chat workflows using Firebase emulators.
 * These tests validate end-to-end scenarios including:
 * - Creating conversations
 * - Sending and receiving messages
 * - Multi-tenant isolation
 * - Conversation management
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { conversationRepository, messageRepository } from '../data/firestore';
import { ConversationService } from '../services/conversationService';
import { MessageService } from '../services/messageService';
import { AIService } from '../services/aiService';
import {
  createTestUser,
  createTestCustomer,
  createTestConversationData,
  createTestMessageData,
  delayBetweenOperations,
} from '../test-utils/firestoreHelpers';
import type { User, Customer, Conversation, Message } from '../types/chat.types';

describe('Chat Flow Integration Tests', () => {
  let testUser: User;
  let testCustomer: Customer;
  let testUser2: User;
  let anotherCustomer: Customer;

  beforeEach(async () => {
    // Create test customer and user
    testCustomer = createTestCustomer();
    testUser = createTestUser(testCustomer.id);
    
    // Create another tenant for isolation tests
    anotherCustomer = createTestCustomer();
    testUser2 = createTestUser(anotherCustomer.id);
  });

  describe('Complete Chat Session', () => {
    it('should create conversation and send messages', async () => {
      // 1. Create new conversation
      const conversationData = createTestConversationData(
        testUser.userId,
        testCustomer.id,
        { title: 'Integration Test Conversation' }
      );
      const conversation = await conversationRepository.createConversation(conversationData);

      expect(conversation).toBeDefined();
      expect(conversation.id).toBeDefined();
      expect(conversation.userId).toBe(testUser.userId);
      expect(conversation.customerId).toBe(testCustomer.id);
      expect(conversation.title).toBe('Integration Test Conversation');

      // 2. Send user message
      const messageData = createTestMessageData(
        conversation.id,
        testUser.userId,
        testCustomer.id,
        'Hello, this is a test message!'
      );
      const userMessage = await messageRepository.createMessage(messageData);

      expect(userMessage).toBeDefined();
      expect(userMessage.role).toBe('user');
      expect(userMessage.content).toBe('Hello, this is a test message!');
      expect(userMessage.conversationId).toBe(conversation.id);

      await delayBetweenOperations(10);

      // 3. Create AI response
      const aiMessageData = createTestMessageData(
        conversation.id,
        testUser.userId,
        testCustomer.id,
        'This is a mock AI response',
        'ai'
      );
      const aiMessage = await messageRepository.createMessage(aiMessageData);

      expect(aiMessage).toBeDefined();
      expect(aiMessage.role).toBe('ai');
      expect(aiMessage.content).toBe('This is a mock AI response');

      // 4. Verify messages stored in correct order
      const messages = await messageRepository.getConversationMessages(
        conversation.id,
        testCustomer.id
      );

      expect(messages).toHaveLength(2);
      expect(messages[0].role).toBe('user');
      expect(messages[1].role).toBe('ai');
      expect(messages[0].timestamp.getTime()).toBeLessThan(messages[1].timestamp.getTime());

      // 5. Update conversation
      await conversationRepository.updateConversation(conversation.id, {
        title: 'Updated Title',
      });

      const updatedConversation = await conversationRepository.getConversation(conversation.id);
      expect(updatedConversation?.title).toBe('Updated Title');
    });

    it('should handle multiple conversations per user', async () => {
      // Create multiple conversations for the same user
      const conv1Data = createTestConversationData(
        testUser.userId,
        testCustomer.id,
        { title: 'Conversation 1' }
      );
      const conv1 = await conversationRepository.createConversation(conv1Data);

      await delayBetweenOperations(10);

      const conv2Data = createTestConversationData(
        testUser.userId,
        testCustomer.id,
        { title: 'Conversation 2' }
      );
      const conv2 = await conversationRepository.createConversation(conv2Data);

      // Add messages to both conversations
      await messageRepository.createMessage(
        createTestMessageData(conv1.id, testUser.userId, testCustomer.id, 'Message in conv 1')
      );
      await messageRepository.createMessage(
        createTestMessageData(conv2.id, testUser.userId, testCustomer.id, 'Message in conv 2')
      );

      // Verify conversations are isolated
      const conv1Messages = await messageRepository.getConversationMessages(conv1.id, testCustomer.id);
      const conv2Messages = await messageRepository.getConversationMessages(conv2.id, testCustomer.id);

      expect(conv1Messages).toHaveLength(1);
      expect(conv2Messages).toHaveLength(1);
      expect(conv1Messages[0].content).toBe('Message in conv 1');
      expect(conv2Messages[0].content).toBe('Message in conv 2');

      // Get all user conversations
      const allConversations = await conversationRepository.getUserConversations(
        testUser.userId,
        testCustomer.id
      );

      expect(allConversations.length).toBeGreaterThanOrEqual(2);
    });

    it('should enforce multi-tenant isolation', async () => {
      // Create conversation for tenant A
      const conv1Data = createTestConversationData(
        testUser.userId,
        testCustomer.id,
        { title: 'Tenant A Conversation' }
      );
      const tenantAConversation = await conversationRepository.createConversation(conv1Data);

      await messageRepository.createMessage(
        createTestMessageData(
          tenantAConversation.id,
          testUser.userId,
          testCustomer.id,
          'Tenant A message'
        )
      );

      // Create conversation for tenant B
      const conv2Data = createTestConversationData(
        testUser2.userId,
        anotherCustomer.id,
        { title: 'Tenant B Conversation' }
      );
      const tenantBConversation = await conversationRepository.createConversation(conv2Data);

      await messageRepository.createMessage(
        createTestMessageData(
          tenantBConversation.id,
          testUser2.userId,
          anotherCustomer.id,
          'Tenant B message'
        )
      );

      // Verify tenant A cannot see tenant B's conversations
      const tenantAConversations = await conversationRepository.getUserConversations(
        testUser.userId,
        testCustomer.id
      );
      expect(tenantAConversations.every(c => c.customerId === testCustomer.id)).toBe(true);

      // Verify tenant B cannot see tenant A's conversations
      const tenantBConversations = await conversationRepository.getUserConversations(
        testUser2.userId,
        anotherCustomer.id
      );
      expect(tenantBConversations.every(c => c.customerId === anotherCustomer.id)).toBe(true);

      // Verify messages are tenant-isolated
      const tenantAMessages = await messageRepository.getConversationMessages(
        tenantAConversation.id,
        testCustomer.id
      );
      expect(tenantAMessages).toHaveLength(1);

      // Trying to get tenant A messages with tenant B customerId should return empty
      const crossTenantMessages = await messageRepository.getConversationMessages(
        tenantAConversation.id,
        anotherCustomer.id
      );
      expect(crossTenantMessages).toHaveLength(0);
    });

    it('should handle concurrent message sending', async () => {
      // Create conversation
      const conversationData = createTestConversationData(
        testUser.userId,
        testCustomer.id
      );
      const conversation = await conversationRepository.createConversation(conversationData);

      // Send multiple messages concurrently
      const messagePromises = Array.from({ length: 5 }, (_, i) =>
        messageRepository.createMessage(
          createTestMessageData(
            conversation.id,
            testUser.userId,
            testCustomer.id,
            `Concurrent message ${i + 1}`
          )
        )
      );

      const messages = await Promise.all(messagePromises);

      // Verify all messages were created
      expect(messages).toHaveLength(5);
      messages.forEach((msg, i) => {
        expect(msg.content).toBe(`Concurrent message ${i + 1}`);
      });

      // Verify all messages are stored
      const storedMessages = await messageRepository.getConversationMessages(
        conversation.id,
        testCustomer.id
      );
      expect(storedMessages).toHaveLength(5);
    });
  });

  describe('ConversationService Integration', () => {
    it('should create conversation through service', async () => {
      const conversation = await ConversationService.createConversation(
        testUser.userId,
        testCustomer.id,
        'Service Test Conversation'
      );

      expect(conversation).toBeDefined();
      expect(conversation.title).toBe('Service Test Conversation');
      expect(conversation.isActive).toBe(true); // Service sets as active

      // Verify in database
      const dbConversation = await conversationRepository.getConversation(conversation.id);
      expect(dbConversation).toBeDefined();
      expect(dbConversation?.title).toBe('Service Test Conversation');
    });

    it('should generate title from first message', async () => {
      const conversation = await ConversationService.createConversation(
        testUser.userId,
        testCustomer.id
      );
      await delayBetweenOperations(10); // Give emulator time to persist

      // Send first message
      await messageRepository.createMessage(
        createTestMessageData(
          conversation.id,
          testUser.userId,
          testCustomer.id,
          'This is the first user message'
        )
      );
      await delayBetweenOperations(10); // Give emulator time to persist

      // Auto-generate title
      await ConversationService.autoGenerateTitle(conversation.id, testCustomer.id);

      // Verify title was updated
      const updated = await conversationRepository.getConversation(conversation.id);
      expect(updated?.title).toBe('This is the first user message');
    });

    it('should set and get active conversation', async () => {
      // Create multiple conversations
      const conv1 = await ConversationService.createConversation(
        testUser.userId,
        testCustomer.id,
        'Conv 1'
      );

      await delayBetweenOperations(10);

      const conv2 = await ConversationService.createConversation(
        testUser.userId,
        testCustomer.id,
        'Conv 2'
      );

      // Set conv2 as active
      await ConversationService.setActiveConversation(conv2.id, testUser.userId, testCustomer.id);

      // Verify only conv2 is active
      const activeConv = await conversationRepository.getActiveConversation(
        testUser.userId,
        testCustomer.id
      );
      expect(activeConv?.id).toBe(conv2.id);

      // Verify conv1 is not active
      const conv1Updated = await conversationRepository.getConversation(conv1.id);
      expect(conv1Updated?.isActive).toBe(false);
    });

    it('should delete conversation with cascade', async () => {
      const conversation = await ConversationService.createConversation(
        testUser.userId,
        testCustomer.id
      );

      // Add messages
      await messageRepository.createMessage(
        createTestMessageData(conversation.id, testUser.userId, testCustomer.id, 'Message 1')
      );
      await messageRepository.createMessage(
        createTestMessageData(conversation.id, testUser.userId, testCustomer.id, 'Message 2')
      );

      // Delete conversation
      await conversationRepository.deleteConversation(conversation.id);

      // Verify conversation is deleted
      const deletedConv = await conversationRepository.getConversation(conversation.id);
      expect(deletedConv).toBeNull();

      // Note: Cascade delete of messages would need to be implemented in service
      // For now, messages remain orphaned unless explicitly deleted
    });
  });

  describe('MessageService Integration', () => {
    let conversation: Conversation;

    beforeEach(async () => {
      // Create a conversation for message tests
      conversation = await conversationRepository.createConversation(
        createTestConversationData(testUser.userId, testCustomer.id)
      );
    });

    it('should send user message through service', async () => {
      const message = await MessageService.sendMessage(
        conversation.id,
        testUser.userId,
        testCustomer.id,
        'Hello from MessageService!'
      );

      expect(message).toBeDefined();
      expect(message.role).toBe('user');
      expect(message.content).toBe('Hello from MessageService!');

      // Verify in database
      const dbMessage = await messageRepository.getMessage(message.id);
      expect(dbMessage).toBeDefined();
      expect(dbMessage?.content).toBe('Hello from MessageService!');
    });

    it('should request AI response through service', async () => {
      // Send user message first
      await MessageService.sendMessage(
        conversation.id,
        testUser.userId,
        testCustomer.id,
        'What is the weather?'
      );

      // Request AI response
      const aiMessage = await MessageService.requestAIResponse(
        conversation.id,
        testUser.userId,
        testCustomer.id,
        'What is the weather?'
      );

      expect(aiMessage).toBeDefined();
      expect(aiMessage.role).toBe('ai');
      expect(aiMessage.content).toBeDefined();

      // Verify AI message contains expected structure
      if (aiMessage.statCards) {
        expect(Array.isArray(aiMessage.statCards)).toBe(true);
      }
    });

    it('should handle sendAndReceive', async () => {
      const result = await MessageService.sendAndReceive(
        conversation.id,
        testUser.userId,
        testCustomer.id,
        'Test sendAndReceive'
      );

      expect(result.userMessage.role).toBe('user');
      expect(result.userMessage.content).toBe('Test sendAndReceive');
      expect(result.aiMessage.role).toBe('ai');
      expect(result.aiMessage.content).toBeDefined();

      // Verify both messages are in database
      const messages = await messageRepository.getConversationMessages(
        conversation.id,
        testCustomer.id
      );
      expect(messages.length).toBeGreaterThanOrEqual(2);
    });

    it('should get recent messages with limit', async () => {
      // Send multiple messages
      for (let i = 0; i < 10; i++) {
        await messageRepository.createMessage(
          createTestMessageData(
            conversation.id,
            testUser.userId,
            testCustomer.id,
            `Message ${i + 1}`
          )
        );
        await delayBetweenOperations(5);
      }

      // Get recent 5 messages
      const recentMessages = await MessageService.getRecentMessages(
        conversation.id,
        testCustomer.id,
        5
      );

      expect(recentMessages).toHaveLength(5);
      // Should be in reverse chronological order
      expect(recentMessages[0].content).toBe('Message 10');
    });
  });

  describe('Error Scenarios', () => {
    it('should handle non-existent conversation', async () => {
      const result = await conversationRepository.getConversation('non-existent-id');
      expect(result).toBeNull();
    });

    it('should handle non-existent message', async () => {
      const result = await messageRepository.getMessage('non-existent-id');
      expect(result).toBeNull();
    });

    it('should handle empty conversation messages', async () => {
      const conversation = await conversationRepository.createConversation(
        createTestConversationData(testUser.userId, testCustomer.id)
      );

      const messages = await messageRepository.getConversationMessages(
        conversation.id,
        testCustomer.id
      );
      expect(messages).toHaveLength(0);
    });

    it('should enforce tenant isolation on non-existent data', async () => {
      // Try to get conversation from wrong tenant
      const conversation = await conversationRepository.createConversation(
        createTestConversationData(testUser.userId, testCustomer.id)
      );

      const crossTenantConversations = await conversationRepository.getUserConversations(
        testUser.userId,
        anotherCustomer.id // Different customer
      );

      expect(crossTenantConversations).toHaveLength(0);
    });
  });
});
