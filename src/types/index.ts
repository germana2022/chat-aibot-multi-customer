/**
 * Central type definitions export
 * 
 * Import all types from a single location:
 * import { User, Customer, Role, Message, Conversation } from '@/types';
 */

// Customer types
export type {
  Customer,
  CustomerDocument,
  CustomerSettings,
  CreateCustomerData,
  UpdateCustomerData,
} from './customer.types';

// Role types
export type {
  Role,
  RoleDocument,
  RoleName,
  Permission,
  CreateRoleData,
  UpdateRoleData,
} from './role.types';

export { DEFAULT_ROLES } from './role.types';

// User types
export type {
  User,
  UserDocument,
  UserWithRoles,
  UserSession,
  CreateUserData,
  UpdateUserData,
  LoginCredentials,
  LoginResponse,
} from './user.types';

// Chat types
export type {
  Message,
  MessageDocument,
  Conversation,
  ConversationDocument,
  ConversationWithMessages,
  CreateConversationData,
  CreateMessageData,
  StatCard,
  ConversationGroup,
} from './chat.types';
