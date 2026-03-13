import { test, expect } from '@playwright/test';

test.describe('Logout Functionality', () => {
  test.beforeEach(async ({ page }) => {
    // Login before each test
    await page.goto('/');
    await page.getByLabel('Email').fill('admin@company.com');
    await page.getByLabel('Password').fill('admin123');
    await page.getByRole('button', { name: 'Sign In' }).click();
    await page.waitForURL('/chat');
  });

  test('should logout from sidebar', async ({ page }) => {
    // Find and click logout button in sidebar
    const logoutButton = page.getByRole('button', { name: 'Logout' });
    await logoutButton.click();

    // Should redirect to login page
    await page.waitForURL('/');
    await expect(page.getByText('Welcome back')).toBeVisible();
  });

  test('should clear session data on logout', async ({ page }) => {
    // Create a conversation
    await page.getByPlaceholder('Message AI Assistant...').fill('Test conversation');
    await page.getByRole('button', { name: 'Send message' }).click();
    await page.waitForTimeout(1500);

    // Logout
    await page.getByRole('button', { name: 'Logout' }).click();
    await page.waitForURL('/');

    // Login again
    await page.getByLabel('Email').fill('admin@company.com');
    await page.getByLabel('Password').fill('admin123');
    await page.getByRole('button', { name: 'Sign In' }).click();
    await page.waitForURL('/chat');

    // Verify old conversations are cleared (new session)
    await expect(page.getByText('New Conversation')).toBeVisible();
  });

  test('should prevent access to chat after logout', async ({ page }) => {
    // Logout
    await page.getByRole('button', { name: 'Logout' }).click();
    await page.waitForURL('/');

    // Try to access chat page directly
    await page.goto('/chat');

    // Should be redirected to login
    await page.waitForURL('/');
    await expect(page.getByText('Welcome back')).toBeVisible();
  });

  test('should display user info before logout', async ({ page }) => {
    // Verify user information is displayed
    await expect(page.getByText('Admin User')).toBeVisible();
    await expect(page.getByText('admin@company.com')).toBeVisible();
  });

  test('should logout with multiple conversations', async ({ page }) => {
    // Create multiple conversations
    await page.getByPlaceholder('Message AI Assistant...').fill('Conversation 1');
    await page.getByRole('button', { name: 'Send message' }).click();
    await page.waitForTimeout(1000);

    await page.getByRole('button', { name: 'New Chat' }).click();
    await page.getByPlaceholder('Message AI Assistant...').fill('Conversation 2');
    await page.getByRole('button', { name: 'Send message' }).click();
    await page.waitForTimeout(1000);

    // Logout
    await page.getByRole('button', { name: 'Logout' }).click();
    await page.waitForURL('/');

    // Verify we're on login page
    await expect(page.getByText('Welcome back')).toBeVisible();
  });

  test('different users should have separate sessions', async ({ page }) => {
    // Create conversation as admin
    await page.getByPlaceholder('Message AI Assistant...').fill('Admin conversation');
    await page.getByRole('button', { name: 'Send message' }).click();
    await page.waitForTimeout(1500);

    // Logout
    await page.getByRole('button', { name: 'Logout' }).click();
    await page.waitForURL('/');

    // Login as different user
    await page.getByLabel('Email').fill('john.doe@company.com');
    await page.getByLabel('Password').fill('john123');
    await page.getByRole('button', { name: 'Sign In' }).click();
    await page.waitForURL('/chat');

    // Verify different user info
    await expect(page.getByText('John Doe')).toBeVisible();
    
    // Should start with new conversation
    await expect(page.getByText('New Conversation')).toBeVisible();
    
    // Previous user's conversations should not be visible
    await expect(page.getByText('Admin conversation')).not.toBeVisible();
  });
});
