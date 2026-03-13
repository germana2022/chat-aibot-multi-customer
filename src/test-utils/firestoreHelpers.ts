/**
 * Test Utilities for Firestore Integration Tests
 * 
 * Provides helper functions for generating test data and managing test state.
 */

import type { User, Customer, Conversation, Message, CreateConversationData, CreateMessageData } from '../types/chat.types';

/**
 * Generate a unique test ID
 */
export function generateTestId(prefix: string = 'test'): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Create a test user
 */
export function createTestUser(customerId: string, overrides?: Partial<User>): User {
  const userId = generateTestId('user');
  const now = new Date();

  return {
    userId,
    customerId,
    email: `test_${userId}@example.com`,
    name: `Test User ${userId}`,
    roleIds: ['user'],
    isActive: true,
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

/**
 * Create a test customer
 */
export function createTestCustomer(overrides?: Partial<Customer>): Customer {
  const customerId = generateTestId('customer');
  const now = new Date();

  return {
    id: customerId,
    name: `Test Customer ${customerId}`,
    isActive: true,
    createdAt: now,
    ...overrides,
  };
}

/**
 * Create test conversation data
 */
export function createTestConversationData(
  userId: string,
  customerId: string,
  overrides?: Partial<CreateConversationData>
): CreateConversationData {
  return {
    userId,
    customerId,
    title: `Test Conversation ${generateTestId()}`,
    ...overrides,
  };
}

/**
 * Create test conversation
 */
export function createTestConversation(
  userId: string,
  customerId: string,
  overrides?: Partial<Conversation>
): Conversation {
  const conversationId = generateTestId('conv');
  const now = new Date();

  return {
    id: conversationId,
    userId,
    customerId,
    title: `Test Conversation ${conversationId}`,
    isActive: false,
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

/**
 * Create test message data
 */
export function createTestMessageData(
  conversationId: string,
  userId: string,
  customerId: string,
  content: string,
  role: 'user' | 'ai' = 'user',
  overrides?: Partial<CreateMessageData>
): CreateMessageData {
  return {
    conversationId,
    userId,
    customerId,
    role,
    content,
    ...overrides,
  };
}

/**
 * Create test message
 */
export function createTestMessage(
  conversationId: string,
  userId: string,
  customerId: string,
  content: string,
  role: 'user' | 'ai' = 'user',
  overrides?: Partial<Message>
): Message {
  const messageId = generateTestId('msg');
  const now = new Date();

  return {
    id: messageId,
    conversationId,
    userId,
    customerId,
    role,
    content,
    timestamp: now,
    ...overrides,
  };
}

/**
 * Create multiple test messages
 */
export function createTestMessages(
  conversationId: string,
  userId: string,
  customerId: string,
  count: number
): Message[] {
  const messages: Message[] = [];
  
  for (let i = 0; i < count; i++) {
    const role: 'user' | 'ai' = i % 2 === 0 ? 'user' : 'ai';
    const message = createTestMessage(
      conversationId,
      userId,
      customerId,
      `Test message ${i + 1}`,
      role
    );
    messages.push(message);
  }
  
  return messages;
}

/**
 * Create test AI message with stat cards
 */
export function createTestAIMessage(
  conversationId: string,
  userId: string,
  customerId: string,
  content: string,
  statCards?: Array<{ label: string; value: string }>,
  postContent?: string
): Message {
  return createTestMessage(
    conversationId,
    userId,
    customerId,
    content,
    'ai',
    { statCards, postContent }
  );
}

/**
 * Wait for a specified duration (for testing timing)
 */
export function wait(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Create a delay between operations (useful for timestamp ordering)
 */
export async function delayBetweenOperations(ms: number = 10): Promise<void> {
  await wait(ms);
}
