import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/preact';
import { LoginPage } from './LoginPage';
import { AuthService } from '../../services/authService';

// Mock preact-router
vi.mock('preact-router', () => ({
  route: vi.fn(),
}));

// Mock AuthService
vi.mock('../../services/authService', () => ({
  AuthService: {
    login: vi.fn(),
  },
}));

// Mock SVG imports
vi.mock('../../assets/icons/login-logo.svg?react', () => ({
  default: () => <div data-testid="login-logo-icon" />,
}));
vi.mock('../../assets/icons/email.svg?react', () => ({
  default: () => <div data-testid="email-icon" />,
}));
vi.mock('../../assets/icons/lock.svg?react', () => ({
  default: () => <div data-testid="lock-icon" />,
}));
vi.mock('../../assets/icons/google.svg?react', () => ({
  default: () => <div data-testid="google-icon" />,
}));
vi.mock('../../assets/icons/github.svg?react', () => ({
  default: () => <div data-testid="github-icon" />,
}));

describe('LoginPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.clear();
  });

  it('should render login form with all fields', () => {
    render(<LoginPage />);

    expect(screen.getByText('Welcome back')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
    expect(screen.getByLabelText('Remember me')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign In' })).toBeInTheDocument();
  });

  it('should update email input value when user types', () => {
    render(<LoginPage />);

    const emailInput = screen.getByLabelText('Email') as HTMLInputElement;
    fireEvent.input(emailInput, { target: { value: 'test@example.com' } });

    expect(emailInput.value).toBe('test@example.com');
  });

  it('should update password input value when user types', () => {
    render(<LoginPage />);

    const passwordInput = screen.getByLabelText('Password') as HTMLInputElement;
    fireEvent.input(passwordInput, { target: { value: 'password123' } });

    expect(passwordInput.value).toBe('password123');
  });

  it('should toggle remember me checkbox', () => {
    render(<LoginPage />);

    const checkbox = screen.getByLabelText('Remember me') as HTMLInputElement;
    expect(checkbox.checked).toBe(false);

    fireEvent.change(checkbox, { target: { checked: true } });
    expect(checkbox.checked).toBe(true);
  });

  it('should call AuthService.login on form submit with valid credentials', async () => {
    const mockLogin = vi.mocked(AuthService.login);
    mockLogin.mockResolvedValue({ success: true, user: { id: 1, email: 'admin@company.com', password: 'admin123', name: 'Admin User' } });

    render(<LoginPage />);

    const emailInput = screen.getByLabelText('Email');
    const passwordInput = screen.getByLabelText('Password');
    const submitButton = screen.getByRole('button', { name: 'Sign In' });

    fireEvent.input(emailInput, { target: { value: 'admin@company.com' } });
    fireEvent.input(passwordInput, { target: { value: 'admin123' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith('admin@company.com', 'admin123');
    });
  });

  it('should display error message on failed login', async () => {
    const mockLogin = vi.mocked(AuthService.login);
    mockLogin.mockResolvedValue({ 
      success: false, 
      error: 'Invalid email or password. Please try again.' 
    });

    render(<LoginPage />);

    const emailInput = screen.getByLabelText('Email');
    const passwordInput = screen.getByLabelText('Password');
    const submitButton = screen.getByRole('button', { name: 'Sign In' });

    fireEvent.input(emailInput, { target: { value: 'wrong@example.com' } });
    fireEvent.input(passwordInput, { target: { value: 'wrongpassword' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('Invalid email or password. Please try again.')).toBeInTheDocument();
    });
  });

  it('should navigate to chat page on successful login', async () => {
    const { route } = await import('preact-router');
    const mockLogin = vi.mocked(AuthService.login);
    mockLogin.mockResolvedValue({ 
      success: true, 
      user: { id: 1, email: 'admin@company.com', password: 'admin123', name: 'Admin User' } 
    });

    render(<LoginPage />);

    const emailInput = screen.getByLabelText('Email');
    const passwordInput = screen.getByLabelText('Password');
    const submitButton = screen.getByRole('button', { name: 'Sign In' });

    fireEvent.input(emailInput, { target: { value: 'admin@company.com' } });
    fireEvent.input(passwordInput, { target: { value: 'admin123' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(route).toHaveBeenCalledWith('/chat');
    });
  });

  it('should show loading state during login', async () => {
    const mockLogin = vi.mocked(AuthService.login);
    mockLogin.mockImplementation(() => new Promise(resolve => setTimeout(() => resolve({ success: true, user: { id: 1, email: 'admin@company.com', password: 'admin123', name: 'Admin User' } }), 100)));

    render(<LoginPage />);

    const emailInput = screen.getByLabelText('Email');
    const passwordInput = screen.getByLabelText('Password');
    const submitButton = screen.getByRole('button', { name: 'Sign In' });

    fireEvent.input(emailInput, { target: { value: 'admin@company.com' } });
    fireEvent.input(passwordInput, { target: { value: 'admin123' } });
    fireEvent.click(submitButton);

    // Should show loading state
    expect(screen.getByText('Signing In...')).toBeInTheDocument();
    expect(submitButton).toBeDisabled();

    // Wait for login to complete
    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalled();
    });
  });

  it('should display error message on unexpected error', async () => {
    const mockLogin = vi.mocked(AuthService.login);
    mockLogin.mockRejectedValue(new Error('Network error'));

    render(<LoginPage />);

    const emailInput = screen.getByLabelText('Email');
    const passwordInput = screen.getByLabelText('Password');
    const submitButton = screen.getByRole('button', { name: 'Sign In' });

    fireEvent.input(emailInput, { target: { value: 'admin@company.com' } });
    fireEvent.input(passwordInput, { target: { value: 'admin123' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('An unexpected error occurred. Please try again.')).toBeInTheDocument();
    });
  });
});
