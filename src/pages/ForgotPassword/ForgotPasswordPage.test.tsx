import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/preact';
import { ForgotPasswordPage } from './ForgotPasswordPage';
import { PasswordResetService } from '../../services/passwordResetService';

vi.mock('../../services/passwordResetService', () => ({
  PasswordResetService: {
    requestPasswordReset: vi.fn(),
  },
}));

vi.mock('../../assets/icons/login-logo.svg?react', () => ({
  default: () => <div data-testid="login-logo-icon" />,
}));
vi.mock('../../assets/icons/email.svg?react', () => ({
  default: () => <div data-testid="email-icon" />,
}));

const mockRequest = vi.mocked(PasswordResetService.requestPasswordReset);

describe('ForgotPasswordPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders email form with Back to Login link', () => {
    render(<ForgotPasswordPage />);

    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Send Reset Link' })).toBeInTheDocument();
    expect(screen.getByText('← Back to Login')).toBeInTheDocument();
  });

  it('shows neutral success message after submit for existing email', async () => {
    mockRequest.mockResolvedValue(undefined);

    render(<ForgotPasswordPage />);

    fireEvent.input(screen.getByLabelText('Email'), { target: { value: 'user@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send Reset Link' }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });

    expect(screen.queryByRole('button', { name: /send reset link/i })).not.toBeInTheDocument();
  });

  it('shows neutral success message after submit even for non-existing email', async () => {
    mockRequest.mockResolvedValue(undefined);

    render(<ForgotPasswordPage />);

    fireEvent.input(screen.getByLabelText('Email'), { target: { value: 'nobody@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send Reset Link' }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });
  });

  it('shows loading state during submit', async () => {
    mockRequest.mockImplementation(() => new Promise(() => {})); // never resolves

    render(<ForgotPasswordPage />);

    fireEvent.input(screen.getByLabelText('Email'), { target: { value: 'user@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send Reset Link' }));

    expect(screen.getByRole('button', { name: 'Sending...' })).toBeDisabled();
  });

  it('shows error banner on network failure', async () => {
    mockRequest.mockRejectedValue(new Error('Network error'));

    render(<ForgotPasswordPage />);

    fireEvent.input(screen.getByLabelText('Email'), { target: { value: 'user@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send Reset Link' }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });

    expect(screen.getByRole('alert').textContent).toMatch(/network error/i);
    // Form should still be visible (not replaced by success)
    expect(screen.getByRole('button', { name: 'Send Reset Link' })).toBeInTheDocument();
  });
});
