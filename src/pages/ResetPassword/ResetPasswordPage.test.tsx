import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/preact';
import { ResetPasswordPage } from './ResetPasswordPage';
import { PasswordResetService } from '../../services/passwordResetService';

vi.mock('preact-router', () => ({
  route: vi.fn(),
}));

vi.mock('../../services/passwordResetService', () => ({
  PasswordResetService: {
    validateResetToken: vi.fn(),
    resetPassword: vi.fn(),
  },
}));

vi.mock('../../assets/icons/login-logo.svg?react', () => ({
  default: () => <div data-testid="login-logo-icon" />,
}));
vi.mock('../../assets/icons/lock.svg?react', () => ({
  default: () => <div data-testid="lock-icon" />,
}));

const mockValidate = vi.mocked(PasswordResetService.validateResetToken);
const mockReset = vi.mocked(PasswordResetService.resetPassword);

// Helper: set window.location.search before rendering
function setToken(token: string) {
  Object.defineProperty(window, 'location', {
    value: { search: token ? `?token=${token}` : '' },
    writable: true,
  });
}

describe('ResetPasswordPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    setToken('testtoken123');
  });

  it('shows loading state while validating token', () => {
    mockValidate.mockImplementation(() => new Promise(() => {})); // never resolves

    render(<ResetPasswordPage />);

    expect(screen.getByLabelText('Loading')).toBeInTheDocument();
  });

  it('shows error message for invalid token', async () => {
    mockValidate.mockResolvedValue({ valid: false, reason: 'invalid' });

    render(<ResetPasswordPage />);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });

    expect(screen.getByRole('alert').textContent).toMatch(/invalid/i);
    expect(screen.getByText('Request a new reset link')).toBeInTheDocument();
  });

  it('shows error message for expired token', async () => {
    mockValidate.mockResolvedValue({ valid: false, reason: 'expired' });

    render(<ResetPasswordPage />);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });

    expect(screen.getByRole('alert').textContent).toMatch(/expired/i);
  });

  it('shows error message for used token', async () => {
    mockValidate.mockResolvedValue({ valid: false, reason: 'used' });

    render(<ResetPasswordPage />);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });

    expect(screen.getByRole('alert').textContent).toMatch(/already been used/i);
  });

  it('renders password form for valid token', async () => {
    mockValidate.mockResolvedValue({ valid: true });

    render(<ResetPasswordPage />);

    await waitFor(() => {
      expect(screen.getByLabelText('New Password')).toBeInTheDocument();
    });

    expect(screen.getByLabelText('Confirm Password')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Update Password' })).toBeInTheDocument();
  });

  it('shows error when passwords do not match', async () => {
    mockValidate.mockResolvedValue({ valid: true });

    render(<ResetPasswordPage />);

    await waitFor(() => screen.getByLabelText('New Password'));

    fireEvent.input(screen.getByLabelText('New Password'), { target: { value: 'SecurePass1!' } });
    fireEvent.input(screen.getByLabelText('Confirm Password'), { target: { value: 'Different1!' } });
    fireEvent.click(screen.getByRole('button', { name: 'Update Password' }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });

    expect(screen.getByRole('alert').textContent).toMatch(/do not match/i);
  });

  it('submits successfully and shows success message', async () => {
    mockValidate.mockResolvedValue({ valid: true });
    mockReset.mockResolvedValue(undefined);

    render(<ResetPasswordPage />);

    await waitFor(() => screen.getByLabelText('New Password'));

    fireEvent.input(screen.getByLabelText('New Password'), { target: { value: 'SecurePass1!' } });
    fireEvent.input(screen.getByLabelText('Confirm Password'), { target: { value: 'SecurePass1!' } });
    fireEvent.click(screen.getByRole('button', { name: 'Update Password' }));

    await waitFor(() => {
      expect(mockReset).toHaveBeenCalledWith('testtoken123', 'SecurePass1!');
    });

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });

    expect(screen.getByRole('alert').textContent).toMatch(/password has been changed/i);
  });

  it('shows loading state during submit', async () => {
    mockValidate.mockResolvedValue({ valid: true });
    mockReset.mockImplementation(() => new Promise(() => {})); // never resolves

    render(<ResetPasswordPage />);

    await waitFor(() => screen.getByLabelText('New Password'));

    fireEvent.input(screen.getByLabelText('New Password'), { target: { value: 'SecurePass1!' } });
    fireEvent.input(screen.getByLabelText('Confirm Password'), { target: { value: 'SecurePass1!' } });
    fireEvent.click(screen.getByRole('button', { name: 'Update Password' }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Updating...' })).toBeDisabled();
    });
  });
});
