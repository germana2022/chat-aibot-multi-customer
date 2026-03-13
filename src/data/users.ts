export interface User {
  id: number;
  email: string;
  password: string;
  name: string;
}

// Mock user accounts for login
export const MOCK_USERS: User[] = [
  {
    id: 1,
    email: 'admin@company.com',
    password: 'admin123',
    name: 'Admin User'
  },
  {
    id: 2,
    email: 'john.doe@company.com',
    password: 'john123',
    name: 'John Doe'
  },
  {
    id: 3,
    email: 'jane.smith@company.com',
    password: 'jane123',
    name: 'Jane Smith'
  }
];

/**
 * Validates user credentials against mock users
 * @param email - User email
 * @param password - User password
 * @returns User object if credentials are valid, null otherwise
 */
export function validateCredentials(email: string, password: string): User | null {
  const user = MOCK_USERS.find(
    (u) => u.email === email && u.password === password
  );
  return user || null;
}
