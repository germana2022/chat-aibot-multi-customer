/**
 * Conversation Repository Unit Tests
 * 
 * Tests Firestore CRUD operations for conversations with multi-tenant isolation.
 */

import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { conversationRepository } from './conversation.repository';
import type { Conversation, CreateConversationData } from '../../types/chat.types';
import { serverTimestamp } from 'firebase/firestore';

// Mock Firestore
vi.mock('firebase/firestore', () => ({
  serverTimestamp: vi.fn(() => ({ seconds: Date.now() / 1000, nanoseconds: 0 })),
}));

// Mock BaseRepository methods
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
          createdAt: { seconds: Date.now() / 1000, nanoseconds: 0 },
          updatedAt: { seconds: Date.now() / 1000, nanoseconds: 0 },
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
        
        const updated = {
          ...doc,
          ...data,
          updatedAt: { seconds: Date.now() / 1000, nanoseconds: 0 },
        };
        mockDocuments.set(id, updated);
        return updated;
      }

      async delete(id: string) {
        mockDocuments.delete(id);
      }

      // Test helper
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

describe('ConversationRepository', () => {
  const testUserId = 'user-123';
  const testCustomerId = 'customer-abc';
  const otherCustomerId = 'customer-xyz';

  beforeEach(async () => {
    // Clear mock data before each test
    const { BaseRepository } = await import('./base.repository');
    (BaseRepository as any)._clearMockData();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('createConversation', () => {
    it('should create a conversation with correct data', async () => {
      const createData: CreateConversationData = {
        userId: testUserId,
        customerId: testCustomerId,
        title: 'Test Conversation',
      };

      const conversation = await conversationRepository.createConversation(createData);

      expect(conversation.id).toBeDefined();
      expect(conversation.userId).toBe(testUserId);
      expect(conversation.customerId).toBe(testCustomerId);
      expect(conversation.title).toBe('Test Conversation');
      expect(conversation.isActive).toBe(false);
      expect(conversation.createdAt).toBeInstanceOf(Date);
      expect(conversation.updatedAt).toBeInstanceOf(Date);
    });

    it('should create conversation with default title when not provided', async () => {
      const createData: CreateConversationData = {
        userId: testUserId,
        customerId: testCustomerId,
      };

      const conversation = await conversationRepository.createConversation(createData);

      expect(conversation.title).toBe('New Conversation');
    });

    it('should generate unique IDs for multiple conversations', async () => {
      const createData: CreateConversationData = {
        userId: testUserId,
        customerId: testCustomerId,
        title: 'Test',
      };

      const conv1 = await conversationRepository.createConversation(createData);
      const conv2 = await conversationRepository.createConversation(createData);

      expect(conv1.id).not.toBe(conv2.id);
    });

    it('should include customerId for multi-tenant isolation', async () => {
      const createData: CreateConversationData = {
        userId: testUserId,
        customerId: testCustomerId,
        title: 'Test',
      };

      const conversation = await conversationRepository.createConversation(createData);

      expect(conversation.customerId).toBe(testCustomerId);
    });

    it('should set isActive to false by default', async () => {
      const createData: CreateConversationData = {
        userId: testUserId,
        customerId: testCustomerId,
      };

      const conversation = await conversationRepository.createConversation(createData);

      expect(conversation.isActive).toBe(false);
    });
  });

  describe('getConversation', () => {
    it('should retrieve conversation by ID', async () => {
      const created = await conversationRepository.createConversation({
        userId: testUserId,
        customerId: testCustomerId,
        title: 'Test',
      });

      const retrieved = await conversationRepository.getConversation(created.id);

      expect(retrieved).toBeDefined();
      expect(retrieved?.id).toBe(created.id);
      expect(retrieved?.title).toBe('Test');
    });

    it('should return null for non-existent conversation', async () => {
      const result = await conversationRepository.getConversation('non-existent-id');

      expect(result).toBeNull();
    });

    it('should convert timestamps to Date objects', async () => {
      const created = await conversationRepository.createConversation({
        userId: testUserId,
        customerId: testCustomerId,
      });

      const retrieved = await conversationRepository.getConversation(created.id);

      expect(retrieved?.createdAt).toBeInstanceOf(Date);
      expect(retrieved?.updatedAt).toBeInstanceOf(Date);
    });
  });

  describe('getUserConversations', () => {
    it('should fetch conversations filtered by userId and customerId', async () => {
      // Create conversations for test user
      await conversationRepository.createConversation({
        userId: testUserId,
        customerId: testCustomerId,
        title: 'Conv 1',
      });
      await conversationRepository.createConversation({
        userId: testUserId,
        customerId: testCustomerId,
        title: 'Conv 2',
      });

      // Create conversation for different user
      await conversationRepository.createConversation({
        userId: 'other-user',
        customerId: testCustomerId,
        title: 'Conv 3',
      });

      const conversations = await conversationRepository.getUserConversations(
        testUserId,
        testCustomerId
      );

      expect(conversations).toHaveLength(2);
      expect(conversations.every(c => c.userId === testUserId)).toBe(true);
      expect(conversations.every(c => c.customerId === testCustomerId)).toBe(true);
    });

    it('should return empty array when user has no conversations', async () => {
      const conversations = await conversationRepository.getUserConversations(
        'non-existent-user',
        testCustomerId
      );

      expect(conversations).toEqual([]);
    });

    it('should not return conversations from other tenants', async () => {
      // Create conversation for other tenant
      await conversationRepository.createConversation({
        userId: testUserId,
        customerId: otherCustomerId,
        title: 'Other Tenant Conv',
      });

      const conversations = await conversationRepository.getUserConversations(
        testUserId,
        testCustomerId
      );

      expect(conversations).toHaveLength(0);
    });

    it('should order conversations by updatedAt descending', async () => {
      const conv1 = await conversationRepository.createConversation({
        userId: testUserId,
        customerId: testCustomerId,
        title: 'First',
      });

      // Wait a bit to ensure different timestamps
      await new Promise(resolve => setTimeout(resolve, 10));

      const conv2 = await conversationRepository.createConversation({
        userId: testUserId,
        customerId: testCustomerId,
        title: 'Second',
      });

      const conversations = await conversationRepository.getUserConversations(
        testUserId,
        testCustomerId
      );

      // Most recent should be first
      expect(conversations[0].id).toBe(conv2.id);
      expect(conversations[1].id).toBe(conv1.id);
    });
  });

  describe('getActiveConversation', () => {
    it('should return active conversation for user', async () => {
      const conv1 = await conversationRepository.createConversation({
        userId: testUserId,
        customerId: testCustomerId,
        title: 'Inactive Conv',
      });

      const conv2 = await conversationRepository.createConversation({
        userId: testUserId,
        customerId: testCustomerId,
        title: 'Active Conv',
      });

      // Set conv2 as active
      await conversationRepository.updateConversation(conv2.id, { isActive: true });

      const active = await conversationRepository.getActiveConversation(
        testUserId,
        testCustomerId
      );

      expect(active).toBeDefined();
      expect(active?.id).toBe(conv2.id);
      expect(active?.isActive).toBe(true);
    });

    it('should return null when no active conversation exists', async () => {
      await conversationRepository.createConversation({
        userId: testUserId,
        customerId: testCustomerId,
      });

      const active = await conversationRepository.getActiveConversation(
        testUserId,
        testCustomerId
      );

      expect(active).toBeNull();
    });

    it('should be tenant-isolated', async () => {
      // Create active conversation for other tenant
      const conv = await conversationRepository.createConversation({
        userId: testUserId,
        customerId: otherCustomerId,
        title: 'Other Tenant Active',
      });
      await conversationRepository.updateConversation(conv.id, { isActive: true });

      const active = await conversationRepository.getActiveConversation(
        testUserId,
        testCustomerId
      );

      expect(active).toBeNull();
    });
  });

  describe('updateConversation', () => {
    it('should update conversation title', async () => {
      const conversation = await conversationRepository.createConversation({
        userId: testUserId,
        customerId: testCustomerId,
        title: 'Original Title',
      });

      await conversationRepository.updateConversation(conversation.id, {
        title: 'Updated Title',
      });

      const updated = await conversationRepository.getConversation(conversation.id);
      expect(updated?.title).toBe('Updated Title');
    });

    it('should update isActive status', async () => {
      const conversation = await conversationRepository.createConversation({
        userId: testUserId,
        customerId: testCustomerId,
      });

      await conversationRepository.updateConversation(conversation.id, {
        isActive: true,
      });

      const updated = await conversationRepository.getConversation(conversation.id);
      expect(updated?.isActive).toBe(true);
    });

    it('should update updatedAt timestamp', async () => {
      const conversation = await conversationRepository.createConversation({
        userId: testUserId,
        customerId: testCustomerId,
      });

      const originalUpdatedAt = conversation.updatedAt.getTime();

      // Wait to ensure timestamp changes
      await new Promise(resolve => setTimeout(resolve, 10));

      await conversationRepository.updateConversation(conversation.id, {
        title: 'New Title',
      });

      const updated = await conversationRepository.getConversation(conversation.id);
      expect(updated?.updatedAt.getTime()).toBeGreaterThan(originalUpdatedAt);
    });
  });

  describe('setActiveConversation', () => {
    it('should set conversation as active', async () => {
      const conversation = await conversationRepository.createConversation({
        userId: testUserId,
        customerId: testCustomerId,
      });

      await conversationRepository.setActiveConversation(
        conversation.id,
        testUserId,
        testCustomerId
      );

      const updated = await conversationRepository.getConversation(conversation.id);
      expect(updated?.isActive).toBe(true);
    });

    it('should deactivate other user conversations', async () => {
      const conv1 = await conversationRepository.createConversation({
        userId: testUserId,
        customerId: testCustomerId,
      });
      const conv2 = await conversationRepository.createConversation({
        userId: testUserId,
        customerId: testCustomerId,
      });

      // Set conv1 as active
      await conversationRepository.setActiveConversation(
        conv1.id,
        testUserId,
        testCustomerId
      );

      // Now set conv2 as active
      await conversationRepository.setActiveConversation(
        conv2.id,
        testUserId,
        testCustomerId
      );

      const conv1Updated = await conversationRepository.getConversation(conv1.id);
      const conv2Updated = await conversationRepository.getConversation(conv2.id);

      expect(conv1Updated?.isActive).toBe(false);
      expect(conv2Updated?.isActive).toBe(true);
    });

    it('should only affect conversations of the same user', async () => {
      const userConv = await conversationRepository.createConversation({
        userId: testUserId,
        customerId: testCustomerId,
      });
      const otherUserConv = await conversationRepository.createConversation({
        userId: 'other-user',
        customerId: testCustomerId,
      });

      // Set other user's conversation as active first
      await conversationRepository.updateConversation(otherUserConv.id, {
        isActive: true,
      });

      // Set test user's conversation as active
      await conversationRepository.setActiveConversation(
        userConv.id,
        testUserId,
        testCustomerId
      );

      const otherUpdated = await conversationRepository.getConversation(otherUserConv.id);
      expect(otherUpdated?.isActive).toBe(true); // Should remain active
    });
  });

  describe('deleteConversation', () => {
    it('should delete conversation', async () => {
      const conversation = await conversationRepository.createConversation({
        userId: testUserId,
        customerId: testCustomerId,
      });

      await conversationRepository.deleteConversation(conversation.id);

      const deleted = await conversationRepository.getConversation(conversation.id);
      expect(deleted).toBeNull();
    });
  });

  describe('clearUserConversations', () => {
    it('should delete all conversations for a user', async () => {
      await conversationRepository.createConversation({
        userId: testUserId,
        customerId: testCustomerId,
      });
      await conversationRepository.createConversation({
        userId: testUserId,
        customerId: testCustomerId,
      });

      await conversationRepository.clearUserConversations(testUserId, testCustomerId);

      const conversations = await conversationRepository.getUserConversations(
        testUserId,
        testCustomerId
      );
      expect(conversations).toHaveLength(0);
    });

    it('should be tenant-isolated', async () => {
      // Create conversations for different tenant
      const otherConv = await conversationRepository.createConversation({
        userId: testUserId,
        customerId: otherCustomerId,
      });

      await conversationRepository.clearUserConversations(testUserId, testCustomerId);

      // Other tenant's conversation should still exist
      const stillExists = await conversationRepository.getConversation(otherConv.id);
      expect(stillExists).toBeDefined();
    });
  });

  describe('Multi-tenant Isolation', () => {
    it('should enforce customerId in all queries', async () => {
      // Create conversations for different tenants
      const conv1 = await conversationRepository.createConversation({
        userId: testUserId,
        customerId: testCustomerId,
        title: 'Tenant 1',
      });
      const conv2 = await conversationRepository.createConversation({
        userId: testUserId,
        customerId: otherCustomerId,
        title: 'Tenant 2',
      });

      // Query for tenant 1
      const tenant1Convs = await conversationRepository.getUserConversations(
        testUserId,
        testCustomerId
      );

      // Should only see tenant 1 conversations
      expect(tenant1Convs).toHaveLength(1);
      expect(tenant1Convs[0].id).toBe(conv1.id);
      expect(tenant1Convs[0].customerId).toBe(testCustomerId);
    });

    it('should not expose conversations from other tenants', async () => {
      await conversationRepository.createConversation({
        userId: testUserId,
        customerId: testCustomerId,
      });
      await conversationRepository.createConversation({
        userId: testUserId,
        customerId: otherCustomerId,
      });

      const conversations = await conversationRepository.getUserConversations(
        testUserId,
        testCustomerId
      );

      expect(conversations.every(c => c.customerId === testCustomerId)).toBe(true);
    });
  });
});
