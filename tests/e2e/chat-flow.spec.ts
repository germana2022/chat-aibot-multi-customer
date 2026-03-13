import { test, expect } from '@playwright/test';

test.describe('Chat Functionality', () => {
  test.beforeEach(async ({ page }) => {
    // Login first
    await page.goto('/');
    await page.getByLabel('Email').fill('admin@company.com');
    await page.getByLabel('Password').fill('admin123');
    await page.getByRole('button', { name: 'Sign In' }).click();
    await page.waitForURL('/chat');
  });

  test('should display chat page after login', async ({ page }) => {
    await expect(page).toHaveURL('/chat');
    await expect(page.getByText('New Conversation')).toBeVisible();
    await expect(page.getByPlaceholder('Message AI Assistant...')).toBeVisible();
  });

  test('should send message and receive AI response', async ({ page }) => {
    const messageInput = page.getByPlaceholder('Message AI Assistant...');
    const sendButton = page.getByRole('button', { name: 'Send message' });

    // Send message
    await messageInput.fill('Hello, how are you?');
    await sendButton.click();

    // Wait for user message to appear
    await expect(page.getByText('Hello, how are you?')).toBeVisible();

    // Wait for loading indicator
    await expect(page.locator('.loadingDots, [class*="loadingDots"]')).toBeVisible({ timeout: 2000 });

    // Wait for AI response (with generous timeout for API simulation)
    await expect(page.locator('text=/great question|understand|help|based on/i').first()).toBeVisible({ timeout: 5000 });

    // Verify conversation title was generated
    const title = await page.textContent('h1');
    expect(title).not.toBe('New Conversation');
  });

  test('should create new conversation', async ({ page }) => {
    // Send a message in first conversation
    await page.getByPlaceholder('Message AI Assistant...').fill('First conversation');
    await page.getByRole('button', { name: 'Send message' }).click();
    await page.waitForTimeout(1000);

    // Click New Chat button
    await page.getByRole('button', { name: 'New Chat' }).click();

    // Verify we're in a new conversation
    await expect(page.getByText('New Conversation')).toBeVisible();
    
    // Verify previous conversation appears in sidebar
    await expect(page.getByText('First conversation')).toBeVisible();
  });

  test('should switch between conversations', async ({ page }) => {
    // Create first conversation
    await page.getByPlaceholder('Message AI Assistant...').fill('First message');
    await page.getByRole('button', { name: 'Send message' }).click();
    await page.waitForTimeout(1500);

    // Create second conversation
    await page.getByRole('button', { name: 'New Chat' }).click();
    await page.getByPlaceholder('Message AI Assistant...').fill('Second message');
    await page.getByRole('button', { name: 'Send message' }).click();
    await page.waitForTimeout(1500);

    // Switch back to first conversation
    await page.getByText('First message').click();
    await expect(page.getByText('First message')).toBeVisible();

    // Switch to second conversation
    await page.getByText('Second message').click();
    await expect(page.getByText('Second message')).toBeVisible();
  });

  test('should disable input while waiting for AI response', async ({ page }) => {
    const messageInput = page.getByPlaceholder('Message AI Assistant...');
    const sendButton = page.getByRole('button', { name: 'Send message' });

    // Send message
    await messageInput.fill('Test message');
    await sendButton.click();

    // Verify input is disabled
    await expect(messageInput).toBeDisabled({ timeout: 1000 });
    await expect(sendButton).toBeDisabled();

    // Wait for response to complete
    await expect(messageInput).toBeEnabled({ timeout: 5000 });
  });

  test('should show conversation groups in sidebar', async ({ page }) => {
    // Send a message to create a conversation
    await page.getByPlaceholder('Message AI Assistant...').fill('Test');
    await page.getByRole('button', { name: 'Send message' }).click();
    await page.waitForTimeout(1000);

    // Check for time-based grouping
    const sidebar = page.locator('aside');
    await expect(sidebar.getByText(/Today|Yesterday|Last 7 Days|Older/)).toBeVisible();
  });

  test('should auto-generate conversation title from first message', async ({ page }) => {
    const longMessage = 'How do I implement authentication in a React application?';
    
    await page.getByPlaceholder('Message AI Assistant...').fill(longMessage);
    await page.getByRole('button', { name: 'Send message' }).click();

    // Wait a moment for title to be generated
    await page.waitForTimeout(1000);

    // Verify title changed from "New Conversation"
    const title = await page.locator('h1').textContent();
    expect(title).toContain('How do I implement');
  });

  test('should persist conversations during session', async ({ page }) => {
    // Create a conversation
    await page.getByPlaceholder('Message AI Assistant...').fill('Persistent message');
    await page.getByRole('button', { name: 'Send message' }).click();
    await page.waitForTimeout(1500);

    // Reload the page
    await page.reload();

    // Verify conversation is still there
    await expect(page.getByText('Persistent message')).toBeVisible();
  });

  test('should clear input field after sending', async ({ page }) => {
    const messageInput = page.getByPlaceholder('Message AI Assistant...');
    
    await messageInput.fill('Test message');
    await page.getByRole('button', { name: 'Send message' }).click();

    // Wait for input to be enabled again
    await expect(messageInput).toBeEnabled({ timeout: 5000 });
    
    // Verify input is cleared
    await expect(messageInput).toHaveValue('');
  });

  test('should send message with Enter key', async ({ page }) => {
    const messageInput = page.getByPlaceholder('Message AI Assistant...');
    
    await messageInput.fill('Test with Enter');
    await messageInput.press('Enter');

    // Verify message was sent
await expect(page.getByText('Test with Enter')).toBeVisible();
  });

  test('should not send empty messages', async ({ page }) => {
    const messageInput = page.getByPlaceholder('Message AI Assistant...');
    const sendButton = page.getByRole('button', { name: 'Send message' });
    
    // Try to send empty message
    await messageInput.fill('   '); // Only spaces
    
    // Button should be disabled
    await expect(sendButton).toBeDisabled();
  });
});
