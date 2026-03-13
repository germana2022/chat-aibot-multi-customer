/**
 * Conversation Repository
 * 
 * Manages conversation data in Firestore with multi-tenant support.
 * All queries are automatically filtered by customerId for tenant isolation.
 */

import { serverTimestamp } from 'firebase/firestore';
import { BaseRepository } from './base.repository';
import { convertTimestamps } from './utils';
import type { 
  Conversation, 
  ConversationDocument, 
  CreateConversationData 
} from '../../types/chat.types';

class ConversationRepository extends BaseRepository<ConversationDocument> {
  constructor() {
    super('conversations');
  }

  /**
   * Create a new conversation
   */
  async createConversation(data: CreateConversationData): Promise<Conversation> {
    const conversationData = {
      userId: data.userId,
      customerId: data.customerId,
      title: data.title || 'New Conversation',
      isActive: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    const doc = await this.create(conversationData as any);
    return this.convertToConversation(doc);
  }

  /**
   * Get conversation by ID
   */
  async getConversation(id: string): Promise<Conversation | null> {
    const doc = await this.getById(id);
    return doc ? this.convertToConversation(doc) : null;
  }

  /**
   * Get all conversations for a user (tenant-filtered)
   */
  async getUserConversations(userId: string, customerId: string): Promise<Conversation[]> {
    const docs = await this.queryDocuments([
      { field: 'customerId', operator: '==', value: customerId },
      { field: 'userId', operator: '==', value: userId }
    ], { orderByField: 'updatedAt', orderDirection: 'desc' });

    return docs.map(doc => this.convertToConversation(doc));
  }

  /**
   * Get active conversation for a user (tenant-filtered)
   */
  async getActiveConversation(userId: string, customerId: string): Promise<Conversation | null> {
    const docs = await this.queryDocuments([
      { field: 'customerId', operator: '==', value: customerId },
      { field: 'userId', operator: '==', value: userId },
      { field: 'isActive', operator: '==', value: true }
    ], { limitCount: 1 });

    return docs.length > 0 ? this.convertToConversation(docs[0]) : null;
  }

  /**
   * Update conversation
   */
  async updateConversation(
    id: string, 
    data: Partial<Pick<Conversation, 'title' | 'isActive'>>
  ): Promise<void> {
    const updateData: any = {
      ...data,
      updatedAt: serverTimestamp(),
    };

    await this.update(id, updateData);
  }

  /**
   * Set active conversation (deactivate others for same user)
   */
  async setActiveConversation(
    conversationId: string, 
    userId: string, 
    customerId: string
  ): Promise<void> {
    // First, deactivate all conversations for this user
    const userConversations = await this.getUserConversations(userId, customerId);
    
    const deactivatePromises = userConversations
      .filter(conv => conv.id !== conversationId)
      .map(conv => this.update(conv.id, { 
        isActive: false,
        updatedAt: serverTimestamp() as any
      }));

    await Promise.all(deactivatePromises);

    // Then activate the selected conversation
    await this.update(conversationId, { 
      isActive: true,
      updatedAt: serverTimestamp() as any
    });
  }

  /**
   * Delete conversation
   */
  async deleteConversation(id: string): Promise<void> {
    await this.delete(id);
  }

  /**
   * Clear all conversations for a user (tenant-filtered)
   */
  async clearUserConversations(userId: string, customerId: string): Promise<void> {
    const conversations = await this.getUserConversations(userId, customerId);
    
    const deletePromises = conversations.map(conv => this.delete(conv.id));
    await Promise.all(deletePromises);
  }

  /**
   * Convert Firestore document to Conversation entity
   */
  private convertToConversation(doc: ConversationDocument): Conversation {
    return convertTimestamps<ConversationDocument, Conversation>(doc, ['createdAt', 'updatedAt']);
  }
}

// Export singleton instance
export const conversationRepository = new ConversationRepository();
