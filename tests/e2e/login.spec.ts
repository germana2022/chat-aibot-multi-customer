import { test, expect } from '@playwright/test';

test.describe('Login Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to login page
    await page.goto('/');
  });

  test('should display login page with all elements', async ({ page }) => {
    // Check page title and elements
    await expect(page.getByText('Welcome back')).toBeVisible();
    await expect(page.getByLabel('Email')).toBeVisible();
    await expect(page.getByLabel('Password')).toBeVisible();
    await expect(page.getByRole('button', { name: /sign in/i })).toBeVisible();
    await expect(page.getByText('Remember me')).toBeVisible();
  });

  test('should login successfully with valid credentials', async ({ page }) => {
    // Fill in login form
    await page.getByLabel('Email').fill('admin@company.com');
    await page.getByLabel('Password').fill('admin123');
    
    // Click sign in button
    await page.getByRole('button', { name: /sign in/i }).click();

    // Wait for navigation to chat page
    await page.waitForURL('/chat');
    
    // Verify we're on the chat page
    await expect(page).toHaveURL('/chat');
    
    // Check that user is stored in sessionStorage
    const sessionUser = await page.evaluate(() => sessionStorage.getItem('currentUser'));
    expect(sessionUser).toBeTruthy();
    
    const user = JSON.parse(sessionUser!);
    expect(user.email).toBe('admin@company.com');
  });

  test('should show error message with invalid credentials', async ({ page }) => {
    // Fill in login form with invalid credentials
    await page.getByLabel('Email').fill('wrong@company.com');
    await page.getByLabel('Password').fill('wrongpassword');
    
    // Click sign in button
    await page.getByRole('button', { name: /sign in/i }).click();

    // Wait for error message
    await expect(page.getByText('Invalid email or password. Please try again.')).toBeVisible();
    
    // Verify we're still on login page
    await expect(page).toHaveURL('/');
  });

  test('should show loading state during login', async ({ page }) => {
    // Fill in login form
    await page.getByLabel('Email').fill('john.doe@company.com');
    await page.getByLabel('Password').fill('john123');
    
    // Click sign in button
    const signInButton = page.getByRole('button', { name: /sign in/i });
    await signInButton.click();

    // Check for loading state (button should show "Signing In..." and be disabled)
    await expect(page.getByText('Signing In...')).toBeVisible();
    await expect(signInButton).toBeDisabled();
  });

  test('should login with different user accounts', async ({ page }) => {
    const testUsers = [
      { email: 'admin@company.com', password: 'admin123', name: 'Admin User' },
      { email: 'john.doe@company.com', password: 'john123', name: 'John Doe' },
      { email: 'jane.smith@company.com', password: 'jane123', name: 'Jane Smith' },
    ];

    for (const user of testUsers) {
      // Clear session storage
      await page.evaluate(() => sessionStorage.clear());
      
      // Go back to login page
      await page.goto('/');
      
      // Fill in login form
      await page.getByLabel('Email').fill(user.email);
      await page.getByLabel('Password').fill(user.password);
      
      // Click sign in button
      await page.getByRole('button', { name: /sign in/i }).click();

      // Wait for navigation
      await page.waitForURL('/chat');
      
      // Verify correct user is logged in
      const sessionUser = await page.evaluate(() => sessionStorage.getItem('currentUser'));
      const loggedInUser = JSON.parse(sessionUser!);
      expect(loggedInUser.email).toBe(user.email);
      expect(loggedInUser.name).toBe(user.name);
    }
  });

  test('should toggle remember me checkbox', async ({ page }) => {
    const checkbox = page.getByLabel('Remember me');
    
    // Initially unchecked
    await expect(checkbox).not.toBeChecked();
    
    // Click to check
    await checkbox.click();
    await expect(checkbox).toBeChecked();
    
    // Click to uncheck
    await checkbox.click();
    await expect(checkbox).not.toBeChecked();
  });
});

test.describe('Protected Routes', () => {
  test('should redirect to login when accessing /chat without authentication', async ({ page }) => {
    // Clear any existing session
    await page.goto('/');
    await page.evaluate(() => sessionStorage.clear());
    
    // Try to access chat page directly
    await page.goto('/chat');
    
    // Should be redirected to login page
    await page.waitForURL('/');
    await expect(page).toHaveURL('/');
    await expect(page.getByText('Welcome back')).toBeVisible();
  });

  test('should access /chat when authenticated', async ({ page }) => {
    // Login first
    await page.goto('/');
    await page.getByLabel('Email').fill('admin@company.com');
    await page.getByLabel('Password').fill('admin123');
    await page.getByRole('button', { name: /sign in/i }).click();
    
    // Wait for navigation to chat
    await page.waitForURL('/chat');
    
    // Refresh the page - should stay on chat page
    await page.reload();
    await expect(page).toHaveURL('/chat');
  });
});
