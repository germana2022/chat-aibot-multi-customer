import { describe, it, expect, beforeEach } from 'vitest';
import { conversationStore } from './conversationStore';

describe('ConversationStore', () => {
  beforeEach(() => {
    conversationStore.clearAll();
  });

  describe('Conversation CRUD', () => {
    it('should create a conversation', () => {
      const conversation = conversationStore.createConversation({
        userId: 1,
        title: 'Test Conversation',
      });

      expect(conversation.id).toBeDefined();
      expect(conversation.userId).toBe(1);
      expect(conversation.title).toBe('Test Conversation');
      expect(conversation.isActive).toBe(false);
      expect(conversation.createdAt).toBeInstanceOf(Date);
    });

    it('should create conversation with default title', () => {
      const conversation = conversationStore.createConversation({
        userId: 1,
      });

      expect(conversation.title).toBe('New Conversation');
    });

    it('should get conversation by ID', () => {
      const created = conversationStore.createConversation({
        userId: 1,
        title: 'Test',
      });

      const retrieved = conversationStore.getConversation(created.id);
      expect(retrieved).toEqual(created);
    });

    it('should return null for non-existent conversation', () => {
      const result = conversationStore.getConversation('non-existent');
      expect(result).toBeNull();
    });

    it('should get all user conversations', () => {
      conversationStore.createConversation({ userId: 1, title: 'Conv 1' });
      conversationStore.createConversation({ userId: 1, title: 'Conv 2' });
      conversationStore.createConversation({ userId: 2, title: 'Conv 3' });

      const user1Convs = conversationStore.getUserConversations(1);
      expect(user1Convs.length).toBe(2);
      expect(user1Convs.every(c => c.userId === 1)).toBe(true);
    });

    it('should sort conversations by updatedAt descending', () => {
      const conv1 = conversationStore.createConversation({ userId: 1, title: 'First' });
      // Update conv2 to have a later timestamp
      const conv2 = conversationStore.createConversation({ userId: 1, title: 'Second' });
      const laterTime = new Date(Date.now() + 1000);
      conversationStore.updateConversation(conv2.id, { updatedAt: laterTime });

      const conversations = conversationStore.getUserConversations(1);
      expect(conversations[0].id).toBe(conv2.id);
      expect(conversations[1].id).toBe(conv1.id);
    });

    it('should update conversation', async () => {
      const conversation = conversationStore.createConversation({
        userId: 1,
        title: 'Original',
      });

      // Wait a bit to ensure different timestamp
      await new Promise(resolve => setTimeout(resolve, 10));

      const updated = conversationStore.updateConversation(conversation.id, {
        title: 'Updated',
      });

      expect(updated?.title).toBe('Updated');
      expect(updated?.updatedAt.getTime()).toBeGreaterThan(conversation.createdAt.getTime());
    });

    it('should delete conversation', () => {
      const conversation = conversationStore.createConversation({
        userId: 1,
        title: 'To Delete',
      });

      const deleted = conversationStore.deleteConversation(conversation.id);
      expect(deleted).toBe(true);

      const retrieved = conversationStore.getConversation(conversation.id);
      expect(retrieved).toBeNull();
    });
  });

  describe('Active Conversation', () => {
    it('should set active conversation', () => {
      const conv1 = conversationStore.createConversation({ userId: 1, title: 'Conv 1' });
      const conv2 = conversationStore.createConversation({ userId: 1, title: 'Conv 2' });

      conversationStore.setActiveConversation(conv1.id);
      expect(conv1.isActive).toBe(true);
      expect(conv2.isActive).toBe(false);

      conversationStore.setActiveConversation(conv2.id);
      expect(conv1.isActive).toBe(false);
      expect(conv2.isActive).toBe(true);
    });

    it('should get active conversation for user', () => {
      const conv1 = conversationStore.createConversation({ userId: 1, title: 'Conv 1' });
      conversationStore.createConversation({ userId: 1, title: 'Conv 2' });

      conversationStore.setActiveConversation(conv1.id);

      const active = conversationStore.getActiveConversation(1);
      expect(active?.id).toBe(conv1.id);
    });

    it('should only deactivate conversations for same user', () => {
      const user1Conv = conversationStore.createConversation({ userId: 1, title: 'User 1' });
      const user2Conv = conversationStore.createConversation({ userId: 2, title: 'User 2' });

      conversationStore.setActiveConversation(user1Conv.id);
      conversationStore.setActiveConversation(user2Conv.id);

      // Refetch to check updated state
      const user1Check = conversationStore.getConversation(user1Conv.id);
      const user2Check = conversationStore.getConversation(user2Conv.id);

      // User 1's conversation should remain active (not affected by user 2's action)
      expect(user1Check?.isActive).toBe(true);
      expect(user2Check?.isActive).toBe(true);
    });
  });

  describe('Message Operations', () => {
    it('should add message to conversation', () => {
      const conversation = conversationStore.createConversation({
        userId: 1,
        title: 'Test',
      });

      const message = conversationStore.addMessage({
        conversationId: conversation.id,
        role: 'user',
        content: 'Hello!',
      });

      expect(message.id).toBeDefined();
      expect(message.conversationId).toBe(conversation.id);
      expect(message.role).toBe('user');
      expect(message.content).toBe('Hello!');
      expect(message.timestamp).toBeInstanceOf(Date);
    });

    it('should get messages for conversation', () => {
      const conversation = conversationStore.createConversation({
        userId: 1,
        title: 'Test',
      });

      conversationStore.addMessage({
        conversationId: conversation.id,
        role: 'user',
        content: 'Message 1',
      });

      conversationStore.addMessage({
        conversationId: conversation.id,
        role: 'ai',
        content: 'Message 2',
      });

      const messages = conversationStore.getMessages(conversation.id);
      expect(messages.length).toBe(2);
      expect(messages[0].content).toBe('Message 1');
      expect(messages[1].content).toBe('Message 2');
    });

    it('should get message by ID', () => {
      const conversation = conversationStore.createConversation({
        userId: 1,
        title: 'Test',
      });

      const message = conversationStore.addMessage({
        conversationId: conversation.id,
        role: 'user',
        content: 'Test message',
      });

      const retrieved = conversationStore.getMessage(message.id);
      expect(retrieved).toEqual(message);
    });

    it('should delete message', () => {
      const conversation = conversationStore.createConversation({
        userId: 1,
        title: 'Test',
      });

      const message = conversationStore.addMessage({
        conversationId: conversation.id,
        role: 'user',
        content: 'To delete',
      });

      const deleted = conversationStore.deleteMessage(message.id);
      expect(deleted).toBe(true);

      const retrieved = conversationStore.getMessage(message.id);
      expect(retrieved).toBeNull();
    });

    it('should delete conversation with messages', () => {
      const conversation = conversationStore.createConversation({
        userId: 1,
        title: 'Test',
      });

      const msg1 = conversationStore.addMessage({
        conversationId: conversation.id,
        role: 'user',
        content: 'Message 1',
      });

      const msg2 = conversationStore.addMessage({
        conversationId: conversation.id,
        role: 'ai',
        content: 'Message 2',
      });

      conversationStore.deleteConversation(conversation.id);

      expect(conversationStore.getMessage(msg1.id)).toBeNull();
      expect(conversationStore.getMessage(msg2.id)).toBeNull();
      expect(conversationStore.getMessages(conversation.id)).toEqual([]);
    });
  });

  describe('Data Management', () => {
    it('should clear user data', () => {
      conversationStore.createConversation({ userId: 1, title: 'User 1 Conv 1' });
      conversationStore.createConversation({ userId: 1, title: 'User 1 Conv 2' });
      conversationStore.createConversation({ userId: 2, title: 'User 2 Conv' });

      conversationStore.clearUserData(1);

      expect(conversationStore.getUserConversations(1).length).toBe(0);
      expect(conversationStore.getUserConversations(2).length).toBe(1);
    });

    it('should get total counts', () => {
      const conv = conversationStore.createConversation({ userId: 1, title: 'Test' });
      conversationStore.addMessage({
        conversationId: conv.id,
        role: 'user',
        content: 'Message',
      });

      expect(conversationStore.getTotalConversations()).toBe(1);
      expect(conversationStore.getTotalMessages()).toBe(1);
    });

    it('should clear all data', () => {
      conversationStore.createConversation({ userId: 1, title: 'Conv 1' });
      conversationStore.createConversation({ userId: 2, title: 'Conv 2' });

      conversationStore.clearAll();

      expect(conversationStore.getTotalConversations()).toBe(0);
      expect(conversationStore.getTotalMessages()).toBe(0);
    });
  });
});
