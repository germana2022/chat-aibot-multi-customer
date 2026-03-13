/**
 * Chat Application Type Definitions
 * 
 * Multi-tenant support: All conversations and messages include customerId
 * for tenant isolation and data security.
 */

import type { Timestamp } from 'firebase/firestore';

export interface StatCard {
  label: string;
  value: string;
}

export interface Message {
  id: string;
  conversationId: string;
  userId: string; // Changed from number to string (Firebase Auth UID)
  customerId: string; // Multi-tenant isolation
  role: 'user' | 'ai';
  content: string;
  timestamp: Date;
  statCards?: StatCard[];
  postContent?: string;
}

export interface Conversation {
  id: string;
  userId: string; // Changed from number to string (Firebase Auth UID)
  customerId: string; // Multi-tenant isolation
  title: string;
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;
}

export interface ConversationWithMessages {
  conversation: Conversation;
  messages: Message[];
}

/**
 * Firestore document versions (with Timestamp instead of Date)
 */
export interface MessageDocument {
  id: string;
  conversationId: string;
  userId: string;
  customerId: string;
  role: 'user' | 'ai';
  content: string;
  timestamp: Timestamp;
  statCards?: StatCard[];
  postContent?: string;
}

export interface ConversationDocument {
  id: string;
  userId: string;
  customerId: string;
  title: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  isActive: boolean;
}

export interface CreateConversationData {
  userId: string; // Changed from number to string
  customerId: string; // Required for multi-tenant
  title?: string;
}

export interface CreateMessageData {
  conversationId: string;
  userId: string; // Added for tracking message sender
  customerId: string; // Required for multi-tenant
  role: 'user' | 'ai';
  content: string;
  statCards?: StatCard[];
  postContent?: string;
}

export interface ConversationGroup {
  label: string;
  conversations: Conversation[];
}
