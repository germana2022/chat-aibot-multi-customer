/**
 * Message Service (Firestore Version)
 * 
 * Handles all message-related operations with multi-tenant support.
 */

import { messageRepository, conversationRepository } from '../data/firestore';
import { AIService } from './aiService';
import type { Message, CreateMessageData } from '../types/chat.types';

export class MessageService {
  /**
   * Send a user message
   */
  static async sendMessage(
    conversationId: string, 
    userId: string, 
    customerId: string, 
    content: string
  ): Promise<Message> {
    const messageData: CreateMessageData = {
      conversationId,
      userId,
      customerId,
      role: 'user',
      content,
    };

    // Create message in Firestore
    const message = await messageRepository.createMessage(messageData);

    // Update conversation's updatedAt timestamp
    await conversationRepository.updateConversation(conversationId, {});

    return message;
  }

  /**
   * Request and add AI response
   */
  static async requestAIResponse(
    conversationId: string, 
    userId: string, 
    customerId: string, 
    userMessage: string
  ): Promise<Message> {
    // Generate AI response
    const aiResponse = await AIService.generateResponse(userMessage);

    // Add AI message to conversation
    const messageData: CreateMessageData = {
      conversationId,
      userId,
      customerId,
      role: 'ai',
      content: aiResponse.content,
      statCards: aiResponse.statCards,
      postContent: aiResponse.postContent,
    };

    // Create message in Firestore
    const message = await messageRepository.createMessage(messageData);

    // Update conversation's updatedAt timestamp
    await conversationRepository.updateConversation(conversationId, {});

    return message;
  }

  /**
   * Get all messages for a conversation (tenant-filtered)
   */
  static async getMessages(conversationId: string, customerId: string): Promise<Message[]> {
    return await messageRepository.getConversationMessages(conversationId, customerId);
  }

  /**
   * Get recent messages for a conversation (tenant-filtered)
   */
  static async getRecentMessages(
    conversationId: string, 
    customerId: string, 
    limit: number = 50
  ): Promise<Message[]> {
    return await messageRepository.getRecentMessages(conversationId, customerId, limit);
  }

  /**
   * Get a specific message
   */
  static async getMessage(messageId: string): Promise<Message | null> {
    return await messageRepository.getMessage(messageId);
  }

  /**
   * Delete a message
   */
  static async deleteMessage(messageId: string): Promise<void> {
    await messageRepository.deleteMessage(messageId);
  }

  /**
   * Send message and get AI response (convenience method)
   */
  static async sendAndReceive(
    conversationId: string, 
    userId: string, 
    customerId: string, 
    content: string
  ): Promise<{
    userMessage: Message;
    aiMessage: Message;
  }> {
    // Send user message
    const userMessage = await this.sendMessage(conversationId, userId, customerId, content);

    // Get AI response
    const aiMessage = await this.requestAIResponse(conversationId, userId, customerId, content);

    return { userMessage, aiMessage };
  }
}
