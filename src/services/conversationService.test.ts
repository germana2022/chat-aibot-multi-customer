/**
 * Conversation Service Unit Tests (Firestore Version)
 * 
 * Tests business logic layer for conversation management with Firestore backend.
 */

import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { ConversationService } from './conversationService';
import type { Conversation } from '../types/chat.types';

// Mock the repositories
vi.mock('../data/firestore', () => {
  const mockConversations = new Map<string, any>();
  const mockMessages = new Map<string, any[]>();
  let convIdCounter = 0;
  let msgIdCounter = 0;

  return {
    conversationRepository: {
      createConversation: vi.fn(async (data) => {
        const id = `conv-${++convIdCounter}`;
        const conversation = {
          id,
          userId: data.userId,
          customerId: data.customerId,
          title: data.title || 'New Conversation',
          isActive: false,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        mockConversations.set(id, conversation);
        mockMessages.set(id, []);
        return conversation;
      }),
      getConversation: vi.fn(async (id) => {
        return mockConversations.get(id) || null;
      }),
      getUserConversations: vi.fn(async (userId, customerId) => {
        return Array.from(mockConversations.values())
          .filter(c => c.userId === userId && c.customerId === customerId)
          .sort((a, b) => b.updatedAt - a.updatedAt);
      }),
      getActiveConversation: vi.fn(async (userId, customerId) => {
        return Array.from(mockConversations.values())
          .find(c => c.userId === userId && c.customerId === customerId && c.isActive) || null;
      }),
      updateConversation: vi.fn(async (id, data) => {
        const conv = mockConversations.get(id);
        if (!conv) return;
        const updated = { ...conv, ...data, updatedAt: new Date() };
        mockConversations.set(id, updated);
      }),
      setActiveConversation: vi.fn(async (conversationId, userId, customerId) => {
        // Deactivate all user conversations
        mockConversations.forEach((conv) => {
          if (conv.userId === userId && conv.customerId === customerId) {
            conv.isActive = false;
          }
        });
        // Activate selected
        const conv = mockConversations.get(conversationId);
        if (conv) {
          conv.isActive = true;
          conv.updatedAt = new Date();
        }
      }),
      deleteConversation: vi.fn(async (id) => {
        mockConversations.delete(id);
        mockMessages.delete(id);
      }),
      clearUserConversations: vi.fn(async (userId, customerId) => {
        const toDelete = Array.from(mockConversations.values())
          .filter(c => c.userId === userId && c.customerId === customerId)
          .map(c => c.id);
        toDelete.forEach(id => {
          mockConversations.delete(id);
          mockMessages.delete(id);
        });
      }),
      _clearMockData: () => {
        mockConversations.clear();
        mockMessages.clear();
        convIdCounter = 0;
        msgIdCounter = 0;
      },
    },
    messageRepository: {
      getConversationMessages: vi.fn(async (conversationId, customerId) => {
        return mockMessages.get(conversationId) || [];
      }),
      getFirstUserMessage: vi.fn(async (conversationId, customerId) => {
        const messages = mockMessages.get(conversationId) || [];
        return messages.find(m => m.role === 'user') || null;
      }),
      createMessage: vi.fn(async (data) => {
        const id = `msg-${++msgIdCounter}`;
        const message = {
          id,
          ...data,
          timestamp: new Date(),
        };
        const messages = mockMessages.get(data.conversationId) || [];
        messages.push(message);
        mockMessages.set(data.conversationId, messages);
        return message;
      }),
    },
  };
});

describe('ConversationService (Firestore)', () => {
  const testUserId = 'user-123';
  const testCustomerId = 'customer-abc';

  beforeEach(async () => {
    const { conversationRepository } = await import('../data/firestore');
    (conversationRepository as any)._clearMockData();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('createConversation', () => {
    it('should create a new conversation with title', async () => {
      const conversation = await ConversationService.createConversation(
        testUserId,
        testCustomerId,
        'Test Conversation'
      );

      expect(conversation.userId).toBe(testUserId);
      expect(conversation.customerId).toBe(testCustomerId);
      expect(conversation.title).toBe('Test Conversation');
      expect(conversation.id).toBeDefined();
    });

    it('should create with default title', async () => {
      const conversation = await ConversationService.createConversation(
        testUserId,
        testCustomerId
      );

      expect(conversation.title).toBe('New Conversation');
    });

    it('should set conversation as active', async () => {
      const { conversationRepository } = await import('../data/firestore');
      
      const conversation = await ConversationService.createConversation(
        testUserId,
        testCustomerId,
        'Test'
      );

      expect(conversationRepository.setActiveConversation).toHaveBeenCalledWith(
        conversation.id,
        testUserId,
        testCustomerId
      );
    });

    it('should call repository with correct data', async () => {
      const { conversationRepository } = await import('../data/firestore');
      
      await ConversationService.createConversation(
        testUserId,
        testCustomerId,
        'My Conversation'
      );

      expect(conversationRepository.createConversation).toHaveBeenCalledWith({
        userId: testUserId,
        customerId: testCustomerId,
        title: 'My Conversation',
      });
    });
  });

  describe('getConversation', () => {
    it('should retrieve conversation by ID', async () => {
      const created = await ConversationService.createConversation(
        testUserId,
        testCustomerId,
        'Test'
      );

      const retrieved = await ConversationService.getConversation(created.id);

      expect(retrieved).toBeDefined();
      expect(retrieved?.id).toBe(created.id);
    });

    it('should return null for non-existent conversation', async () => {
      const result = await ConversationService.getConversation('non-existent');
      expect(result).toBeNull();
    });

    it('should call repository getConversation', async () => {
      const { conversationRepository } = await import('../data/firestore');
      
      await ConversationService.getConversation('test-id');

      expect(conversationRepository.getConversation).toHaveBeenCalledWith('test-id');
    });
  });

  describe('getConversationWithMessages', () => {
    it('should get conversation with messages', async () => {
      const { messageRepository } = await import('../data/firestore');
      
      const conversation = await ConversationService.createConversation(
        testUserId,
        testCustomerId,
        'Test'
      );

      // Add a mock message
      await messageRepository.createMessage({
        conversationId: conversation.id,
        userId: testUserId,
        customerId: testCustomerId,
        role: 'user',
        content: 'Hello',
      });

      const result = await ConversationService.getConversationWithMessages(
        conversation.id,
        testCustomerId
      );

      expect(result).toBeDefined();
      expect(result?.conversation.id).toBe(conversation.id);
      expect(result?.messages.length).toBe(1);
    });

    it('should return null for non-existent conversation', async () => {
      const result = await ConversationService.getConversationWithMessages(
        'non-existent',
        testCustomerId
      );
      expect(result).toBeNull();
    });

    it('should throw error on unauthorized access', async () => {
      const conversation = await ConversationService.createConversation(
        testUserId,
        testCustomerId,
        'Test'
      );

      await expect(
        ConversationService.getConversationWithMessages(
          conversation.id,
          'wrong-customer-id'
        )
      ).rejects.toThrow('Unauthorized access to conversation');
    });
  });

  describe('getUserConversations', () => {
    it('should get all conversations for user', async () => {
      await ConversationService.createConversation(testUserId, testCustomerId, 'Conv 1');
      await ConversationService.createConversation(testUserId, testCustomerId, 'Conv 2');

      const conversations = await ConversationService.getUserConversations(
        testUserId,
        testCustomerId
      );

      expect(conversations.length).toBe(2);
      expect(conversations.every(c => c.userId === testUserId)).toBe(true);
      expect(conversations.every(c => c.customerId === testCustomerId)).toBe(true);
    });

    it('should return empty array for user with no conversations', async () => {
      const conversations = await ConversationService.getUserConversations(
        'other-user',
        testCustomerId
      );
      expect(conversations).toEqual([]);
    });

    it('should be tenant-isolated', async () => {
      await ConversationService.createConversation(testUserId, 'other-customer', 'Test');

      const conversations = await ConversationService.getUserConversations(
        testUserId,
        testCustomerId
      );

      expect(conversations).toHaveLength(0);
    });
  });

  describe('updateConversationTitle', () => {
    it('should update conversation title', async () => {
      const conversation = await ConversationService.createConversation(
        testUserId,
        testCustomerId,
        'Original'
      );

      await ConversationService.updateConversationTitle(conversation.id, 'Updated');

      const updated = await ConversationService.getConversation(conversation.id);
      expect(updated?.title).toBe('Updated');
    });

    it('should call repository update', async () => {
      const { conversationRepository } = await import('../data/firestore');
      
      await ConversationService.updateConversationTitle('conv-id', 'New Title');

      expect(conversationRepository.updateConversation).toHaveBeenCalledWith(
        'conv-id',
        { title: 'New Title' }
      );
    });
  });

  describe('generateTitle', () => {
    it('should return message as title if short enough', () => {
      const title = ConversationService.generateTitle('Short message');
      expect(title).toBe('Short message');
    });

    it('should truncate long messages', () => {
      const longMessage = 'a'.repeat(60);
      const title = ConversationService.generateTitle(longMessage);

      expect(title.length).toBe(53); // 50 chars + '...'
      expect(title.endsWith('...')).toBe(true);
    });

    it('should handle exact 50 character messages', () => {
      const exactMessage = 'a'.repeat(50);
      const title = ConversationService.generateTitle(exactMessage);

      expect(title).toBe(exactMessage);
      expect(title.length).toBe(50);
    });
  });

  describe('autoGenerateTitle', () => {
    it('should generate title from first user message', async () => {
      const { messageRepository } = await import('../data/firestore');
      
      const conversation = await ConversationService.createConversation(
        testUserId,
        testCustomerId
      );

      await messageRepository.createMessage({
        conversationId: conversation.id,
        userId: testUserId,
        customerId: testCustomerId,
        role: 'user',
        content: 'How do I use TypeScript?',
      });

      await ConversationService.autoGenerateTitle(conversation.id, testCustomerId);

      const updated = await ConversationService.getConversation(conversation.id);
      expect(updated?.title).toBe('How do I use TypeScript?');
    });

    it('should call getFirstUserMessage', async () => {
      const { messageRepository } = await import('../data/firestore');
      
      await ConversationService.autoGenerateTitle('conv-id', testCustomerId);

      expect(messageRepository.getFirstUserMessage).toHaveBeenCalledWith(
        'conv-id',
        testCustomerId
      );
    });

    it('should not update title if no user message exists', async () => {
      const { conversationRepository } = await import('../data/firestore');
      vi.clearAllMocks();
      
      const conversation = await ConversationService.createConversation(
        testUserId,
        testCustomerId
      );

      await ConversationService.autoGenerateTitle(conversation.id, testCustomerId);

      // Should not call updateConversation since there's no user message
      const updateCalls = (conversationRepository.updateConversation as any).mock.calls.filter(
        (call: any[]) => call[1]?.title
      );
      expect(updateCalls.length).toBe(0);
    });
  });
});
