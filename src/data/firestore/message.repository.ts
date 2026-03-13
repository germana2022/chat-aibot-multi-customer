/**
 * Message Repository
 * 
 * Manages message data in Firestore with multi-tenant support.
 * All queries are automatically filtered by customerId for tenant isolation.
 */

import { serverTimestamp } from 'firebase/firestore';
import { BaseRepository } from './base.repository';
import { convertTimestamps } from './utils';
import type { 
  Message, 
  MessageDocument, 
  CreateMessageData 
} from '../../types/chat.types';

class MessageRepository extends BaseRepository<MessageDocument> {
  constructor() {
    super('messages');
  }

  /**
   * Create a new message
   */
  async createMessage(data: CreateMessageData): Promise<Message> {
    const messageData: any = {
      conversationId: data.conversationId,
      userId: data.userId,
      customerId: data.customerId,
      role: data.role,
      content: data.content,
      timestamp: serverTimestamp(),
    };

    // Only include optional fields if they're defined
    // Firestore doesn't allow undefined values
    if (data.statCards !== undefined) {
      messageData.statCards = data.statCards;
    }
    if (data.postContent !== undefined) {
      messageData.postContent = data.postContent;
    }

    const doc = await this.create(messageData);
    return this.convertToMessage(doc);
  }

  /**
   * Get message by ID
   */
  async getMessage(id: string): Promise<Message | null> {
    const doc = await this.getById(id);
    return doc ? this.convertToMessage(doc) : null;
  }

  /**
   * Get all messages for a conversation (tenant-filtered)
   */
  async getConversationMessages(
    conversationId: string, 
    customerId: string
  ): Promise<Message[]> {
    const docs = await this.queryDocuments([
      { field: 'customerId', operator: '==', value: customerId },
      { field: 'conversationId', operator: '==', value: conversationId }
    ], { orderByField: 'timestamp', orderDirection: 'asc' });

    return docs.map(doc => this.convertToMessage(doc));
  }

  /**
   * Get recent messages for a conversation (tenant-filtered)
   * Returns messages in reverse chronological order (newest first)
   */
  async getRecentMessages(
    conversationId: string, 
    customerId: string,
    limitCount: number = 50
  ): Promise<Message[]> {
    const docs = await this.queryDocuments([
      { field: 'customerId', operator: '==', value: customerId },
      { field: 'conversationId', operator: '==', value: conversationId }
    ], { 
      orderByField: 'timestamp', 
      orderDirection: 'desc',
      limitCount 
    });

    // Return in reverse chronological order (newest first)
    return docs.map(doc => this.convertToMessage(doc));
  }

  /**
   * Get messages by user (tenant-filtered)
   */
  async getUserMessages(userId: string, customerId: string): Promise<Message[]> {
    const docs = await this.queryDocuments([
      { field: 'customerId', operator: '==', value: customerId },
      { field: 'userId', operator: '==', value: userId }
    ], { orderByField: 'timestamp', orderDirection: 'desc' });

    return docs.map(doc => this.convertToMessage(doc));
  }

  /**
   * Delete message
   */
  async deleteMessage(id: string): Promise<void> {
    await this.delete(id);
  }

  /**
   * Delete all messages for a conversation (tenant-filtered)
   */
  async deleteConversationMessages(
    conversationId: string, 
    customerId: string
  ): Promise<void> {
    const messages = await this.getConversationMessages(conversationId, customerId);
    
    const deletePromises = messages.map(msg => this.delete(msg.id));
    await Promise.all(deletePromises);
  }

  /**
   * Count messages in a conversation (tenant-filtered)
   */
  async countConversationMessages(
    conversationId: string, 
    customerId: string
  ): Promise<number> {
    const messages = await this.getConversationMessages(conversationId, customerId);
    return messages.length;
  }

  /**
   * Get first user message in conversation (for title generation)
   */
  async getFirstUserMessage(
    conversationId: string, 
    customerId: string
  ): Promise<Message | null> {
    const docs = await this.queryDocuments([
      { field: 'customerId', operator: '==', value: customerId },
      { field: 'conversationId', operator: '==', value: conversationId },
      { field: 'role', operator: '==', value: 'user' }
    ], { 
      orderByField: 'timestamp', 
      orderDirection: 'asc',
      limitCount: 1 
    });

    return docs.length > 0 ? this.convertToMessage(docs[0]) : null;
  }

  /**
   * Convert Firestore document to Message entity
   */
  private convertToMessage(doc: MessageDocument): Message {
    return convertTimestamps<MessageDocument, Message>(doc, ['timestamp']);
  }
}

// Export singleton instance
export const messageRepository = new MessageRepository();
