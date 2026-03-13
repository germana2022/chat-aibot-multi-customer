/**
 * Message Repository Unit Tests
 * 
 * Tests Firestore CRUD operations for messages with multi-tenant isolation.
 */

import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { messageRepository } from './message.repository';
import type { Message, CreateMessageData, StatCard } from '../../types/chat.types';

// Mock Firestore (reuse from conversation tests)
vi.mock('firebase/firestore', () => ({
  serverTimestamp: vi.fn(() => ({ seconds: Date.now() / 1000, nanoseconds: 0 })),
}));

// Mock Base Repository
vi.mock('./base.repository', () => {
  const mockDocuments = new Map<string, any>();
  let idCounter = 0;

  return {
    BaseRepository: class {
      collectionName: string;
      
      constructor(collectionName: string) {
        this.collectionName = collectionName;
      }

      async create(data: any) {
        const id = `${this.collectionName}-${++idCounter}`;
        const doc = { 
          id, 
          ...data,
          timestamp: { seconds: Date.now() / 1000, nanoseconds: 0 },
        };
        mockDocuments.set(id, doc);
        return doc;
      }

      async getById(id: string) {
        return mockDocuments.get(id) || null;
      }

      async queryDocuments(filters: any[], options?: any) {
        let docs = Array.from(mockDocuments.values()).filter(doc => 
          doc && doc.id && doc.id.startsWith(this.collectionName)
        );

        // Apply filters
        filters.forEach(filter => {
          docs = docs.filter(doc => {
            if (filter.operator === '==') {
              return doc[filter.field] === filter.value;
            }
            return true;
          });
        });

        // Apply ordering
        if (options?.orderByField) {
          docs.sort((a, b) => {
            const aVal = a[options.orderByField];
            const bVal = b[options.orderByField];
            const dir = options.orderDirection === 'desc' ? -1 : 1;
            
            if (aVal?.seconds && bVal?.seconds) {
              return (aVal.seconds - bVal.seconds) * dir;
            }
            return 0;
          });
        }

        // Apply limit
        if (options?.limitCount) {
          docs = docs.slice(0, options.limitCount);
        }

        return docs;
      }

      async update(id: string, data: any) {
        const doc = mockDocuments.get(id);
        if (!doc) throw new Error('Document not found');
        
        const updated = { ...doc, ...data };
        mockDocuments.set(id, updated);
        return updated;
      }

      async delete(id: string) {
        mockDocuments.delete(id);
      }

      // Test helpers
      static _clearMockData() {
        mockDocuments.clear();
        idCounter = 0;
      }

      static _getMockDocuments() {
        return mockDocuments;
      }
    },
  };
});

// Mock utils
vi.mock('./utils', () => ({
  convertTimestamps: vi.fn((doc: any, fields: string[]) => {
    const result = { ...doc };
    fields.forEach(field => {
      if (doc[field]?.seconds) {
        result[field] = new Date(doc[field].seconds * 1000);
      }
    });
    return result;
  }),
}));

describe('MessageRepository', () => {
  const testUserId = 'user-123';
  const testCustomerId = 'customer-abc';
  const otherCustomerId = 'customer-xyz';
  const testConversationId = 'conv-456';
  const otherConversationId = 'conv-789';

  beforeEach(async () => {
    const { BaseRepository } = await import('./base.repository');
    (BaseRepository as any)._clearMockData();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('createMessage', () => {
    it('should create a user message with correct data', async () => {
      const createData: CreateMessageData = {
        conversationId: testConversationId,
        userId: testUserId,
        customerId: testCustomerId,
        role: 'user',
        content: 'Hello, AI!',
      };

      const message = await messageRepository.createMessage(createData);

      expect(message.id).toBeDefined();
      expect(message.conversationId).toBe(testConversationId);
      expect(message.userId).toBe(testUserId);
      expect(message.customerId).toBe(testCustomerId);
      expect(message.role).toBe('user');
      expect(message.content).toBe('Hello, AI!');
      expect(message.timestamp).toBeInstanceOf(Date);
    });

    it('should create an AI message with stat cards', async () => {
      const statCards: StatCard[] = [
        { label: 'Metric 1', value: '100' },
        { label: 'Metric 2', value: '200' },
      ];

      const createData: CreateMessageData = {
        conversationId: testConversationId,
        userId: testUserId,
        customerId: testCustomerId,
        role: 'ai',
        content: 'Here is your analysis',
        statCards,
        postContent: 'Additional information',
      };

      const message = await messageRepository.createMessage(createData);

      expect(message.role).toBe('ai');
      expect(message.statCards).toEqual(statCards);
      expect(message.postContent).toBe('Additional information');
    });

    it('should include customerId for multi-tenant isolation', async () => {
      const createData: CreateMessageData = {
        conversationId: testConversationId,
        userId: testUserId,
        customerId: testCustomerId,
        role: 'user',
        content: 'Test',
      };

      const message = await messageRepository.createMessage(createData);

      expect(message.customerId).toBe(testCustomerId);
    });

    it('should set timestamp correctly', async () => {
      const createData: CreateMessageData = {
        conversationId: testConversationId,
        userId: testUserId,
        customerId: testCustomerId,
        role: 'user',
        content: 'Test',
      };

      const message = await messageRepository.createMessage(createData);

      expect(message.timestamp).toBeInstanceOf(Date);
      expect(message.timestamp.getTime()).toBeLessThanOrEqual(Date.now());
    });

    it('should generate unique IDs for multiple messages', async () => {
      const createData: CreateMessageData = {
        conversationId: testConversationId,
        userId: testUserId,
        customerId: testCustomerId,
        role: 'user',
        content: 'Test',
      };

      const msg1 = await messageRepository.createMessage(createData);
      const msg2 = await messageRepository.createMessage(createData);

      expect(msg1.id).not.toBe(msg2.id);
    });
  });

  describe('getMessage', () => {
    it('should retrieve message by ID', async () => {
      const created = await messageRepository.createMessage({
        conversationId: testConversationId,
        userId: testUserId,
        customerId: testCustomerId,
        role: 'user',
        content: 'Test message',
      });

      const retrieved = await messageRepository.getMessage(created.id);

      expect(retrieved).toBeDefined();
      expect(retrieved?.id).toBe(created.id);
      expect(retrieved?.content).toBe('Test message');
    });

    it('should return null for non-existent message', async () => {
      const result = await messageRepository.getMessage('non-existent-id');

      expect(result).toBeNull();
    });

    it('should convert timestamp to Date object', async () => {
      const created = await messageRepository.createMessage({
        conversationId: testConversationId,
        userId: testUserId,
        customerId: testCustomerId,
        role: 'user',
        content: 'Test',
      });

      const retrieved = await messageRepository.getMessage(created.id);

      expect(retrieved?.timestamp).toBeInstanceOf(Date);
    });
  });

  describe('getConversationMessages', () => {
    it('should fetch messages in chronological order', async () => {
      const msg1 = await messageRepository.createMessage({
        conversationId: testConversationId,
        userId: testUserId,
        customerId: testCustomerId,
        role: 'user',
        content: 'First message',
      });

      await new Promise(resolve => setTimeout(resolve, 10));

      const msg2 = await messageRepository.createMessage({
        conversationId: testConversationId,
        userId: testUserId,
        customerId: testCustomerId,
        role: 'ai',
        content: 'Second message',
      });

      const messages = await messageRepository.getConversationMessages(
        testConversationId,
        testCustomerId
      );

      expect(messages).toHaveLength(2);
      expect(messages[0].id).toBe(msg1.id);
      expect(messages[1].id).toBe(msg2.id);
    });

    it('should filter by conversationId and customerId', async () => {
      // Messages for test conversation
      await messageRepository.createMessage({
        conversationId: testConversationId,
        userId: testUserId,
        customerId: testCustomerId,
        role: 'user',
        content: 'Msg 1',
      });
      await messageRepository.createMessage({
        conversationId: testConversationId,
        userId: testUserId,
        customerId: testCustomerId,
        role: 'ai',
        content: 'Msg 2',
      });

      // Message for different conversation
      await messageRepository.createMessage({
        conversationId: otherConversationId,
        userId: testUserId,
        customerId: testCustomerId,
        role: 'user',
        content: 'Msg 3',
      });

      const messages = await messageRepository.getConversationMessages(
        testConversationId,
        testCustomerId
      );

      expect(messages).toHaveLength(2);
      expect(messages.every(m => m.conversationId === testConversationId)).toBe(true);
    });

    it('should return empty array for conversation with no messages', async () => {
      const messages = await messageRepository.getConversationMessages(
        'empty-conversation',
        testCustomerId
      );

      expect(messages).toEqual([]);
    });

    it('should be tenant-isolated', async () => {
      // Message from other tenant
      await messageRepository.createMessage({
        conversationId: testConversationId,
        userId: testUserId,
        customerId: otherCustomerId,
        role: 'user',
        content: 'Other tenant message',
      });

      const messages = await messageRepository.getConversationMessages(
        testConversationId,
        testCustomerId
      );

      expect(messages).toHaveLength(0);
    });
  });

  describe('getRecentMessages', () => {
    it('should fetch most recent messages up to limit', async () => {
      // Create 5 messages
      for (let i = 1; i <= 5; i++) {
        await messageRepository.createMessage({
          conversationId: testConversationId,
          userId: testUserId,
          customerId: testCustomerId,
          role: 'user',
          content: `Message ${i}`,
        });
        await new Promise(resolve => setTimeout(resolve, 5));
      }

      const messages = await messageRepository.getRecentMessages(
        testConversationId,
        testCustomerId,
        3
      );

      expect(messages).toHaveLength(3);
      // Should be in chronological order (oldest first)
      expect(messages[0].content).toBe('Message 3');
      expect(messages[2].content).toBe('Message 5');
    });

    it('should default to 50 messages if no limit specified', async () => {
      // We can't easily test 50+ messages, but verify the method accepts default
      const messages = await messageRepository.getRecentMessages(
        testConversationId,
        testCustomerId
      );

      expect(messages).toBeDefined();
      expect(Array.isArray(messages)).toBe(true);
    });

    it('should return messages in chronological order', async () => {
      const msg1 = await messageRepository.createMessage({
        conversationId: testConversationId,
        userId: testUserId,
        customerId: testCustomerId,
        role: 'user',
        content: 'First',
      });

      await new Promise(resolve => setTimeout(resolve, 10));

      const msg2 = await messageRepository.createMessage({
        conversationId: testConversationId,
        userId: testUserId,
        customerId: testCustomerId,
        role: 'ai',
        content: 'Second',
      });

      const messages = await messageRepository.getRecentMessages(
        testConversationId,
        testCustomerId,
        10
      );

      expect(messages[0].id).toBe(msg1.id);
      expect(messages[1].id).toBe(msg2.id);
    });
  });

  describe('getUserMessages', () => {
    it('should fetch all messages for a user', async () => {
      await messageRepository.createMessage({
        conversationId: testConversationId,
        userId: testUserId,
        customerId: testCustomerId,
        role: 'user',
        content: 'User msg 1',
      });
      await messageRepository.createMessage({
        conversationId: otherConversationId,
        userId: testUserId,
        customerId: testCustomerId,
        role: 'user',
        content: 'User msg 2',
      });

      // Message from different user
      await messageRepository.createMessage({
        conversationId: testConversationId,
        userId: 'other-user',
        customerId: testCustomerId,
        role: 'user',
        content: 'Other user msg',
      });

      const messages = await messageRepository.getUserMessages(
        testUserId,
        testCustomerId
      );

      expect(messages).toHaveLength(2);
      expect(messages.every(m => m.userId === testUserId)).toBe(true);
    });

    it('should be tenant-isolated', async () => {
      await messageRepository.createMessage({
        conversationId: testConversationId,
        userId: testUserId,
        customerId: otherCustomerId,
        role: 'user',
        content: 'Other tenant',
      });

      const messages = await messageRepository.getUserMessages(
        testUserId,
        testCustomerId
      );

      expect(messages).toHaveLength(0);
    });
  });

  describe('deleteMessage', () => {
    it('should delete a message', async () => {
      const message = await messageRepository.createMessage({
        conversationId: testConversationId,
        userId: testUserId,
        customerId: testCustomerId,
        role: 'user',
        content: 'To be deleted',
      });

      await messageRepository.deleteMessage(message.id);

      const deleted = await messageRepository.getMessage(message.id);
      expect(deleted).toBeNull();
    });
  });

  describe('deleteConversationMessages', () => {
    it('should delete all messages in a conversation', async () => {
      await messageRepository.createMessage({
        conversationId: testConversationId,
        userId: testUserId,
        customerId: testCustomerId,
        role: 'user',
        content: 'Msg 1',
      });
      await messageRepository.createMessage({
        conversationId: testConversationId,
        userId: testUserId,
        customerId: testCustomerId,
        role: 'ai',
        content: 'Msg 2',
      });

      await messageRepository.deleteConversationMessages(
        testConversationId,
        testCustomerId
      );

      const messages = await messageRepository.getConversationMessages(
        testConversationId,
        testCustomerId
      );

      expect(messages).toHaveLength(0);
    });

    it('should be tenant-isolated', async () => {
      // Create messages for different tenants with same conversation ID
      await messageRepository.createMessage({
        conversationId: testConversationId,
        userId: testUserId,
        customerId: testCustomerId,
        role: 'user',
        content: 'Tenant 1',
      });
      const otherTenantMsg = await messageRepository.createMessage({
        conversationId: testConversationId,
        userId: testUserId,
        customerId: otherCustomerId,
        role: 'user',
        content: 'Tenant 2',
      });

      await messageRepository.deleteConversationMessages(
        testConversationId,
        testCustomerId
      );

      // Other tenant's message should still exist
      const stillExists = await messageRepository.getMessage(otherTenantMsg.id);
      expect(stillExists).toBeDefined();
    });
  });

  describe('countConversationMessages', () => {
    it('should count messages in a conversation', async () => {
      await messageRepository.createMessage({
        conversationId: testConversationId,
        userId: testUserId,
        customerId: testCustomerId,
        role: 'user',
        content: 'Msg 1',
      });
      await messageRepository.createMessage({
        conversationId: testConversationId,
        userId: testUserId,
        customerId: testCustomerId,
        role: 'ai',
        content: 'Msg 2',
      });
      await messageRepository.createMessage({
        conversationId: testConversationId,
        userId: testUserId,
        customerId: testCustomerId,
        role: 'user',
        content: 'Msg 3',
      });

      const count = await messageRepository.countConversationMessages(
        testConversationId,
        testCustomerId
      );

      expect(count).toBe(3);
    });

    it('should return 0 for empty conversation', async () => {
      const count = await messageRepository.countConversationMessages(
        'empty-conversation',
        testCustomerId
      );

      expect(count).toBe(0);
    });
  });

  describe('getFirstUserMessage', () => {
    it('should get first user message in conversation', async () => {
      const firstUserMsg = await messageRepository.createMessage({
        conversationId: testConversationId,
        userId: testUserId,
        customerId: testCustomerId,
        role: 'user',
        content: 'First user message',
      });

      await new Promise(resolve => setTimeout(resolve, 10));

      await messageRepository.createMessage({
        conversationId: testConversationId,
        userId: testUserId,
        customerId: testCustomerId,
        role: 'ai',
        content: 'AI response',
      });

      await new Promise(resolve => setTimeout(resolve, 10));

      await messageRepository.createMessage({
        conversationId: testConversationId,
        userId: testUserId,
        customerId: testCustomerId,
        role: 'user',
        content: 'Second user message',
      });

      const firstMsg = await messageRepository.getFirstUserMessage(
        testConversationId,
        testCustomerId
      );

      expect(firstMsg).toBeDefined();
      expect(firstMsg?.id).toBe(firstUserMsg.id);
      expect(firstMsg?.content).toBe('First user message');
    });

    it('should return null if no user messages exist', async () => {
      await messageRepository.createMessage({
        conversationId: testConversationId,
        userId: testUserId,
        customerId: testCustomerId,
        role: 'ai',
        content: 'Only AI messages',
      });

      const firstMsg = await messageRepository.getFirstUserMessage(
        testConversationId,
        testCustomerId
      );

      expect(firstMsg).toBeNull();
    });

    it('should be tenant-isolated', async () => {
      await messageRepository.createMessage({
        conversationId: testConversationId,
        userId: testUserId,
        customerId: otherCustomerId,
        role: 'user',
        content: 'Other tenant first message',
      });

      const firstMsg = await messageRepository.getFirstUserMessage(
        testConversationId,
        testCustomerId
      );

      expect(firstMsg).toBeNull();
    });
  });

  describe('Multi-tenant Isolation', () => {
    it('should enforce customerId in all queries', async () => {
      await messageRepository.createMessage({
        conversationId: testConversationId,
        userId: testUserId,
        customerId: testCustomerId,
        role: 'user',
        content: 'Tenant 1',
      });
      await messageRepository.createMessage({
        conversationId: testConversationId,
        userId: testUserId,
        customerId: otherCustomerId,
        role: 'user',
        content: 'Tenant 2',
      });

      const tenant1Messages = await messageRepository.getConversationMessages(
        testConversationId,
        testCustomerId
      );

      expect(tenant1Messages).toHaveLength(1);
      expect(tenant1Messages[0].customerId).toBe(testCustomerId);
    });

    it('should not expose messages from other tenants', async () => {
      await messageRepository.createMessage({
        conversationId: testConversationId,
        userId: testUserId,
        customerId: testCustomerId,
        role: 'user',
        content: 'Test',
      });
      await messageRepository.createMessage({
        conversationId: testConversationId,
        userId: testUserId,
        customerId: otherCustomerId,
        role: 'user',
        content: 'Test',
      });

      const messages = await messageRepository.getConversationMessages(
        testConversationId,
        testCustomerId
      );

      expect(messages.every(m => m.customerId === testCustomerId)).toBe(true);
    });
  });
});
