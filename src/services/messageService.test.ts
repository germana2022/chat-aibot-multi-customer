import { describe, it, expect, beforeEach, vi } from 'vitest';
import { MessageService } from './messageService';
import { AIService } from './aiService';
import type { Message } from '../types/chat.types';

// Mock Firestore repositories
const messagesMap = new Map<string, Message>();
const conversationsUpdateMap = new Map<string, any>();

vi.mock('../data/firestore', () => ({
  messageRepository: {
    createMessage: vi.fn(async (data: any) => {
      const message: Message = {
        id: `msg_${Date.now()}_${Math.random()}`,
        conversationId: data.conversationId,
        userId: data.userId,
        customerId: data.customerId,
        role: data.role,
        content: data.content,
        statCards: data.statCards,
        postContent: data.postContent,
        timestamp: new Date(),
      };
      messagesMap.set(message.id, message);
      return message;
    }),
    getConversationMessages: vi.fn(async (conversationId: string, customerId: string) => {
      return Array.from(messagesMap.values())
        .filter(msg => 
          msg.conversationId === conversationId && 
          msg.customerId === customerId
        )
        .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    }),
    getRecentMessages: vi.fn(async (conversationId: string, customerId: string, limit: number = 50) => {
      return Array.from(messagesMap.values())
        .filter(msg => 
          msg.conversationId === conversationId && 
          msg.customerId === customerId
        )
        .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
        .slice(0, limit);
    }),
    getMessage: vi.fn(async (messageId: string) => {
      return messagesMap.get(messageId) || null;
    }),
    deleteMessage: vi.fn(async (messageId: string) => {
      messagesMap.delete(messageId);
    }),
  },
  conversationRepository: {
    updateConversation: vi.fn(async (conversationId: string, data: any) => {
      conversationsUpdateMap.set(conversationId, data);
    }),
  },
}));

// Mock AIService
vi.mock('./aiService', () => ({
  AIService: {
    generateResponse: vi.fn(),
  },
}));

describe('MessageService (Firestore)', () => {
  const testConversationId = 'conv_123';
  const testUserId = 'user_456';
  const testCustomerId = 'customer_789';

  beforeEach(() => {
    messagesMap.clear();
    conversationsUpdateMap.clear();
    vi.clearAllMocks();
  });

  describe('sendMessage', () => {
    it('should send a user message', async () => {
      const message = await MessageService.sendMessage(
        testConversationId,
        testUserId,
        testCustomerId,
        'Hello!'
      );

      expect(message.conversationId).toBe(testConversationId);
      expect(message.userId).toBe(testUserId);
      expect(message.customerId).toBe(testCustomerId);
      expect(message.role).toBe('user');
      expect(message.content).toBe('Hello!');
      expect(message.timestamp).toBeInstanceOf(Date);
    });

    it('should add message to repository', async () => {
      await MessageService.sendMessage(
        testConversationId,
        testUserId,
        testCustomerId,
        'Test message'
      );

      const messages = await MessageService.getMessages(testConversationId, testCustomerId);
      expect(messages.length).toBe(1);
      expect(messages[0].content).toBe('Test message');
    });

    it('should update conversation timestamp', async () => {
      const { conversationRepository } = await import('../data/firestore');

      await MessageService.sendMessage(
        testConversationId,
        testUserId,
        testCustomerId,
        'Test'
      );

      expect(conversationRepository.updateConversation).toHaveBeenCalledWith(
        testConversationId,
        {}
      );
    });

    it('should call repository with correct data', async () => {
      const { messageRepository } = await import('../data/firestore');

      await MessageService.sendMessage(
        testConversationId,
        testUserId,
        testCustomerId,
        'Hello'
      );

      expect(messageRepository.createMessage).toHaveBeenCalledWith({
        conversationId: testConversationId,
        userId: testUserId,
        customerId: testCustomerId,
        role: 'user',
        content: 'Hello',
      });
    });
  });

  describe('requestAIResponse', () => {
    it('should request and add AI response', async () => {
      const mockAIResponse = {
        content: 'AI response here',
      };

      vi.mocked(AIService.generateResponse).mockResolvedValue(mockAIResponse);

      const message = await MessageService.requestAIResponse(
        testConversationId,
        testUserId,
        testCustomerId,
        'User message'
      );

      expect(message.role).toBe('ai');
      expect(message.content).toBe('AI response here');
      expect(AIService.generateResponse).toHaveBeenCalledWith('User message');
    });

    it('should handle AI responses with stat cards', async () => {
      const mockAIResponse = {
        content: 'Response with stats',
        statCards: [
          { label: 'Metric 1', value: '100' },
          { label: 'Metric 2', value: '200' },
        ],
        postContent: 'Additional info',
      };

      vi.mocked(AIService.generateResponse).mockResolvedValue(mockAIResponse);

      const message = await MessageService.requestAIResponse(
        testConversationId,
        testUserId,
        testCustomerId,
        'User message'
      );

      expect(message.statCards).toEqual(mockAIResponse.statCards);
      expect(message.postContent).toBe('Additional info');
    });

    it('should update conversation timestamp', async () => {
      const { conversationRepository } = await import('../data/firestore');
      const mockAIResponse = { content: 'AI response' };

      vi.mocked(AIService.generateResponse).mockResolvedValue(mockAIResponse);

      await MessageService.requestAIResponse(
        testConversationId,
        testUserId,
        testCustomerId,
        'User message'
      );

      expect(conversationRepository.updateConversation).toHaveBeenCalledWith(
        testConversationId,
        {}
      );
    });

    it('should call repository with correct AI message data', async () => {
      const { messageRepository } = await import('../data/firestore');
      const mockAIResponse = {
        content: 'AI content',
        statCards: [{ label: 'Test', value: '123' }],
        postContent: 'Post content',
      };

      vi.mocked(AIService.generateResponse).mockResolvedValue(mockAIResponse);

      await MessageService.requestAIResponse(
        testConversationId,
        testUserId,
        testCustomerId,
        'User message'
      );

      expect(messageRepository.createMessage).toHaveBeenCalledWith({
        conversationId: testConversationId,
        userId: testUserId,
        customerId: testCustomerId,
        role: 'ai',
        content: 'AI content',
        statCards: mockAIResponse.statCards,
        postContent: 'Post content',
      });
    });
  });

  describe('getMessages', () => {
    it('should get all messages for conversation', async () => {
      await MessageService.sendMessage(testConversationId, testUserId, testCustomerId, 'Message 1');
      await new Promise(resolve => setTimeout(resolve, 5)); // Small delay for timestamp ordering
      await MessageService.sendMessage(testConversationId, testUserId, testCustomerId, 'Message 2');

      const messages = await MessageService.getMessages(testConversationId, testCustomerId);

      expect(messages.length).toBe(2);
      expect(messages[0].content).toBe('Message 1');
      expect(messages[1].content).toBe('Message 2');
    });

    it('should return empty array for conversation with no messages', async () => {
      const messages = await MessageService.getMessages(testConversationId, testCustomerId);
      expect(messages).toEqual([]);
    });

    it('should be tenant-isolated', async () => {
      await MessageService.sendMessage(testConversationId, testUserId, 'customer_1', 'Message 1');
      await MessageService.sendMessage(testConversationId, testUserId, 'customer_2', 'Message 2');

      const customer1Messages = await MessageService.getMessages(testConversationId, 'customer_1');
      const customer2Messages = await MessageService.getMessages(testConversationId, 'customer_2');

      expect(customer1Messages.length).toBe(1);
      expect(customer1Messages[0].content).toBe('Message 1');
      expect(customer2Messages.length).toBe(1);
      expect(customer2Messages[0].content).toBe('Message 2');
    });
  });

  describe('getRecentMessages', () => {
    it('should get recent messages with limit', async () => {
      for (let i = 1; i <= 5; i++) {
        await MessageService.sendMessage(
          testConversationId,
          testUserId,
          testCustomerId,
          `Message ${i}`
        );
        await new Promise(resolve => setTimeout(resolve, 5));
      }

      const recentMessages = await MessageService.getRecentMessages(
        testConversationId,
        testCustomerId,
        3
      );

      expect(recentMessages.length).toBe(3);
      // Should be in reverse chronological order
      expect(recentMessages[0].content).toBe('Message 5');
      expect(recentMessages[1].content).toBe('Message 4');
      expect(recentMessages[2].content).toBe('Message 3');
    });

    it('should default to 50 messages limit', async () => {
      const { messageRepository } = await import('../data/firestore');

      await MessageService.getRecentMessages(testConversationId, testCustomerId);

      expect(messageRepository.getRecentMessages).toHaveBeenCalledWith(
        testConversationId,
        testCustomerId,
        50
      );
    });
  });

  describe('getMessage', () => {
    it('should get specific message by ID', async () => {
      const sent = await MessageService.sendMessage(
        testConversationId,
        testUserId,
        testCustomerId,
        'Test message'
      );

      const retrieved = await MessageService.getMessage(sent.id);

      expect(retrieved).toEqual(sent);
    });

    it('should return null for non-existent message', async () => {
      const result = await MessageService.getMessage('non-existent-id');
      expect(result).toBeNull();
    });
  });

  describe('deleteMessage', () => {
    it('should delete a message', async () => {
      const message = await MessageService.sendMessage(
        testConversationId,
        testUserId,
        testCustomerId,
        'To delete'
      );

      await MessageService.deleteMessage(message.id);

      const retrieved = await MessageService.getMessage(message.id);
      expect(retrieved).toBeNull();
    });

    it('should call repository deleteMessage', async () => {
      const { messageRepository } = await import('../data/firestore');
      const message = await MessageService.sendMessage(
        testConversationId,
        testUserId,
        testCustomerId,
        'Test'
      );

      await MessageService.deleteMessage(message.id);

      expect(messageRepository.deleteMessage).toHaveBeenCalledWith(message.id);
    });
  });

  describe('sendAndReceive', () => {
    it('should send user message and receive AI response', async () => {
      const mockAIResponse = {
        content: 'AI response',
      };

      vi.mocked(AIService.generateResponse).mockResolvedValue(mockAIResponse);

      const result = await MessageService.sendAndReceive(
        testConversationId,
        testUserId,
        testCustomerId,
        'Hello AI!'
      );

      expect(result.userMessage.role).toBe('user');
      expect(result.userMessage.content).toBe('Hello AI!');
      expect(result.aiMessage.role).toBe('ai');
      expect(result.aiMessage.content).toBe('AI response');
    });

    it('should add both messages to repository', async () => {
      const mockAIResponse = {
        content: 'AI response',
      };

      vi.mocked(AIService.generateResponse).mockResolvedValue(mockAIResponse);

      await MessageService.sendAndReceive(
        testConversationId,
        testUserId,
        testCustomerId,
        'Test'
      );

      const messages = await MessageService.getMessages(testConversationId, testCustomerId);
      expect(messages.length).toBe(2);
      expect(messages[0].role).toBe('user');
      expect(messages[1].role).toBe('ai');
    });

    it('should update conversation timestamp twice', async () => {
      const { conversationRepository } = await import('../data/firestore');
      const mockAIResponse = { content: 'AI response' };

      vi.mocked(AIService.generateResponse).mockResolvedValue(mockAIResponse);

      await MessageService.sendAndReceive(
        testConversationId,
        testUserId,
        testCustomerId,
        'Test'
      );

      // Should be called twice: once for user message, once for AI message
      expect(conversationRepository.updateConversation).toHaveBeenCalledTimes(2);
    });
  });
});
