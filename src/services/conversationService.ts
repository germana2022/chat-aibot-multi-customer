/**
 * Conversation Service (Firestore Version)
 * 
 * Handles all conversation-related operations with multi-tenant support.
 */

import { conversationRepository, messageRepository } from '../data/firestore';
import type { Conversation, ConversationWithMessages } from '../types/chat.types';

export class ConversationService {
  private static readonly ACTIVE_CONVERSATION_KEY = 'activeConversationId';

  /**
   * Check if we're in a browser environment with sessionStorage
   */
  private static hasSessionStorage(): boolean {
    return typeof window !== 'undefined' && typeof sessionStorage !== 'undefined';
  }

  /**
   * Create a new conversation
   */
  static async createConversation(
    userId: string, 
    customerId: string, 
    title?: string
  ): Promise<Conversation> {
    const conversation = await conversationRepository.createConversation({
      userId,
      customerId,
      title: title || 'New Conversation',
    });

    // Set as active conversation
    await this.setActiveConversation(conversation.id, userId, customerId);

    // Return updated conversation with isActive set to true
    return {
      ...conversation,
      isActive: true,
    };
  }

  /**
   * Get conversation by ID with messages
   */
  static async getConversationWithMessages(
    id: string, 
    customerId: string
  ): Promise<ConversationWithMessages | null> {
    const conversation = await conversationRepository.getConversation(id);
    if (!conversation) return null;

    // Verify tenant access
    if (conversation.customerId !== customerId) {
      throw new Error('Unauthorized access to conversation');
    }

    const messages = await messageRepository.getConversationMessages(id, customerId);

    return {
      conversation,
      messages,
    };
  }

  /**
   * Get conversation by ID
   */
  static async getConversation(id: string): Promise<Conversation | null> {
    return await conversationRepository.getConversation(id);
  }

  /**
   * Get all conversations for a user (tenant-filtered)
   */
  static async getUserConversations(userId: string, customerId: string): Promise<Conversation[]> {
    return await conversationRepository.getUserConversations(userId, customerId);
  }

  /**
   * Update conversation title
   */
  static async updateConversationTitle(id: string, title: string): Promise<void> {
    await conversationRepository.updateConversation(id, { title });
  }

  /**
   * Generate title from first message
   */
  static generateTitle(firstMessage: string): string {
    const maxLength = 50;
    if (firstMessage.length <= maxLength) {
      return firstMessage;
    }
    return firstMessage.substring(0, maxLength) + '...';
  }

  /**
   * Auto-generate and set title from first message
   */
  static async autoGenerateTitle(conversationId: string, customerId: string): Promise<void> {
    const firstUserMessage = await messageRepository.getFirstUserMessage(
      conversationId, 
      customerId
    );

    if (firstUserMessage) {
      const title = this.generateTitle(firstUserMessage.content);
      await this.updateConversationTitle(conversationId, title);
    }
  }

  /**
   * Delete conversation
   */
  static async deleteConversation(id: string, customerId: string): Promise<void> {
    // Delete all messages first
    await messageRepository.deleteConversationMessages(id, customerId);
    
    // Delete conversation
    await conversationRepository.deleteConversation(id);
    
    // Clear from session if it was active (browser only)
    if (this.hasSessionStorage()) {
      if (sessionStorage.getItem(this.ACTIVE_CONVERSATION_KEY) === id) {
        sessionStorage.removeItem(this.ACTIVE_CONVERSATION_KEY);
      }
    }
  }

  /**
   * Set active conversation
   */
  static async setActiveConversation(
    id: string, 
    userId: string, 
    customerId: string
  ): Promise<void> {
    await conversationRepository.setActiveConversation(id, userId, customerId);
    // Only use sessionStorage in browser environment
    if (this.hasSessionStorage()) {
      sessionStorage.setItem(this.ACTIVE_CONVERSATION_KEY, id);
    }
  }

  /**
   * Get active conversation for user (tenant-filtered)
   */
  static async getActiveConversation(userId: string, customerId: string): Promise<Conversation | null> {
    return await conversationRepository.getActiveConversation(userId, customerId);
  }

  /**
   * Get active conversation ID from session
   */
  static getActiveConversationId(): string | null {
    // Only use sessionStorage in browser environment
    if (this.hasSessionStorage()) {
      return sessionStorage.getItem(this.ACTIVE_CONVERSATION_KEY);
    }
    return null;
  }

  /**
   * Clear all conversations for user (tenant-filtered)
   */
  static async clearUserConversations(userId: string, customerId: string): Promise<void> {
    await conversationRepository.clearUserConversations(userId, customerId);
    // Only use sessionStorage in browser environment
    if (this.hasSessionStorage()) {
      sessionStorage.removeItem(this.ACTIVE_CONVERSATION_KEY);
    }
  }

  /**
   * Group conversations by time period
   */
  static groupConversationsByTime(conversations: Conversation[]): {
    today: Conversation[];
    yesterday: Conversation[];
    lastWeek: Conversation[];
    older: Conversation[];
  } {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const lastWeek = new Date(today);
    lastWeek.setDate(lastWeek.getDate() - 7);

    return {
      today: conversations.filter(c => c.updatedAt >= today),
      yesterday: conversations.filter(c => c.updatedAt >= yesterday && c.updatedAt < today),
      lastWeek: conversations.filter(c => c.updatedAt >= lastWeek && c.updatedAt < yesterday),
      older: conversations.filter(c => c.updatedAt < lastWeek),
    };
  }
}
