import type { Conversation, Message, CreateConversationData, CreateMessageData } from '../types/chat.types';

/**
 * In-memory data storage for conversations and messages
 * Simulates database tables
 */
class ConversationStore {
  private conversations: Map<string, Conversation> = new Map();
  private messages: Map<string, Message[]> = new Map();
  private messageById: Map<string, Message> = new Map();

  /**
   * Create a new conversation
   */
  createConversation(data: CreateConversationData): Conversation {
    const id = `conv-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const conversation: Conversation = {
      id,
      userId: data.userId,
      title: data.title || 'New Conversation',
      createdAt: new Date(),
      updatedAt: new Date(),
      isActive: false,
    };

    this.conversations.set(id, conversation);
    this.messages.set(id, []);
    return conversation;
  }

  /**
   * Get conversation by ID
   */
  getConversation(id: string): Conversation | null {
    return this.conversations.get(id) || null;
  }

  /**
   * Get all conversations for a user
   */
  getUserConversations(userId: number): Conversation[] {
    return Array.from(this.conversations.values())
      .filter(conv => conv.userId === userId)
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  }

  /**
   * Update conversation
   */
  updateConversation(id: string, updates: Partial<Conversation>): Conversation | null {
    const conversation = this.conversations.get(id);
    if (!conversation) return null;

    const updated = {
      ...conversation,
      ...updates,
      // Use provided updatedAt if explicitly set, otherwise use current time
      updatedAt: updates.updatedAt !== undefined ? updates.updatedAt : new Date(),
    };

    this.conversations.set(id, updated);
    return updated;
  }

  /**
   * Delete conversation and its messages
   */
  deleteConversation(id: string): boolean {
    const messages = this.messages.get(id) || [];
    messages.forEach(msg => this.messageById.delete(msg.id));
    
    this.messages.delete(id);
    return this.conversations.delete(id);
  }

  /**
   * Set active conversation (deactivate others for the user)
   */
  setActiveConversation(id: string): void {
    const conversation = this.conversations.get(id);
    if (!conversation) return;

    // Deactivate all conversations for this user
    this.conversations.forEach((conv) => {
      if (conv.userId === conversation.userId) {
        conv.isActive = false;
      }
    });

    // Activate the selected conversation
    conversation.isActive = true;
    conversation.updatedAt = new Date();
  }

  /**
   * Get active conversation for a user
   */
  getActiveConversation(userId: number): Conversation | null {
    return Array.from(this.conversations.values())
      .find(conv => conv.userId === userId && conv.isActive) || null;
  }

  /**
   * Add message to conversation
   */
  addMessage(data: CreateMessageData): Message {
    const id = `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const message: Message = {
      id,
      conversationId: data.conversationId,
      role: data.role,
      content: data.content,
      timestamp: new Date(),
      statCards: data.statCards,
      postContent: data.postContent,
    };

    const conversationMessages = this.messages.get(data.conversationId) || [];
    conversationMessages.push(message);
    this.messages.set(data.conversationId, conversationMessages);
    this.messageById.set(id, message);

    // Update conversation's updatedAt
    const conversation = this.conversations.get(data.conversationId);
    if (conversation) {
      conversation.updatedAt = new Date();
    }

    return message;
  }

  /**
   * Get all messages for a conversation
   */
  getMessages(conversationId: string): Message[] {
    return this.messages.get(conversationId) || [];
  }

  /**
   * Get message by ID
   */
  getMessage(id: string): Message | null {
    return this.messageById.get(id) || null;
  }

  /**
   * Delete message
   */
  deleteMessage(id: string): boolean {
    const message = this.messageById.get(id);
    if (!message) return false;

    const conversationMessages = this.messages.get(message.conversationId);
    if (conversationMessages) {
      const index = conversationMessages.findIndex(msg => msg.id === id);
      if (index > -1) {
        conversationMessages.splice(index, 1);
      }
    }

    return this.messageById.delete(id);
  }

  /**
   * Clear all data for a user
   */
  clearUserData(userId: number): void {
    const userConversations = this.getUserConversations(userId);
    userConversations.forEach(conv => this.deleteConversation(conv.id));
  }

  /**
   * Clear all data (for testing)
   */
  clearAll(): void {
    this.conversations.clear();
    this.messages.clear();
    this.messageById.clear();
  }

  /**
   * Get total conversation count
   */
  getTotalConversations(): number {
    return this.conversations.size;
  }

  /**
   * Get total message count
   */
  getTotalMessages(): number {
    return this.messageById.size;
  }
}

// Singleton instance
export const conversationStore = new ConversationStore();
