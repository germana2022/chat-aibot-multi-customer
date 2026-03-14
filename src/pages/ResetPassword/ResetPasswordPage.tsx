import type { JSX } from 'preact';
import { useState, useEffect } from 'preact/hooks';
import { route } from 'preact-router';
import LoginLogoIcon from '../../assets/icons/login-logo.svg?react';
import LockIcon from '../../assets/icons/lock.svg?react';
import { PasswordResetService } from '../../services/passwordResetService';
import styles from './ResetPasswordPage.module.css';

interface ResetPasswordPageProps {
  path?: string;
}

type TokenState = 'loading' | 'valid' | 'invalid' | 'expired' | 'used';

function getToken(): string {
  const params = new URLSearchParams(window.location.search);
  return params.get('token') || '';
}

export function ResetPasswordPage(_props: ResetPasswordPageProps): JSX.Element {
  const [tokenState, setTokenState] = useState<TokenState>('loading');
  const [token] = useState(getToken);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!token) {
      setTokenState('invalid');
      return;
    }

    PasswordResetService.validateResetToken(token).then(({ valid, reason }) => {
      if (valid) {
        setTokenState('valid');
      } else {
        setTokenState((reason as TokenState) || 'invalid');
      }
    }).catch(() => {
      setTokenState('invalid');
    });
  }, [token]);

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    setFormError('');

    if (newPassword !== confirmPassword) {
      setFormError('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      await PasswordResetService.resetPassword(token, newPassword);
      setSuccess(true);
      setTimeout(() => route('/'), 2000);
    } catch (err: any) {
      setFormError(err?.message || 'Failed to reset password. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (tokenState === 'loading') {
    return (
      <div class={styles.page}>
        <div class={styles.card}>
          <div class={styles.spinner} aria-label="Loading" />
        </div>
      </div>
    );
  }

  if (tokenState !== 'valid') {
    const messages: Record<string, string> = {
      expired: 'This password reset link has expired.',
      used: 'This password reset link has already been used.',
      invalid: 'This password reset link is invalid.',
    };

    return (
      <div class={styles.page}>
        <div class={styles.card}>
          <div class={styles.header}>
            <div class={styles.logoWrap}>
              <LoginLogoIcon class={styles.logoImg} />
            </div>
            <h1 class={styles.title}>Link unavailable</h1>
          </div>
          <div class={styles.errorMessage} role="alert">
            {messages[tokenState] || messages.invalid}
          </div>
          <a href="/forgot-password" class={styles.requestLink}>
            Request a new reset link
          </a>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div class={styles.page}>
        <div class={styles.card}>
          <div class={styles.header}>
            <div class={styles.logoWrap}>
              <LoginLogoIcon class={styles.logoImg} />
            </div>
            <h1 class={styles.title}>Password updated</h1>
          </div>
          <div class={styles.successMessage} role="alert">
            Your password has been changed. Redirecting to login...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div class={styles.page}>
      <div class={styles.card}>
        <div class={styles.header}>
          <div class={styles.logoWrap}>
            <LoginLogoIcon class={styles.logoImg} />
          </div>
          <h1 class={styles.title}>Set new password</h1>
          <p class={styles.subtitle}>Choose a strong password for your account.</p>
        </div>

        <form class={styles.form} onSubmit={handleSubmit}>
          {formError && (
            <div class={styles.errorBanner} role="alert">
              {formError}
            </div>
          )}

          <div class={styles.fieldGroup}>
            <label class={styles.fieldLabel} for="new-password">New Password</label>
            <div class={styles.inputWrap}>
              <LockIcon class={styles.inputIcon} />
              <input
                id="new-password"
                type={showNew ? 'text' : 'password'}
                class={styles.inputField}
                placeholder="••••••••"
                value={newPassword}
                onInput={(e) => setNewPassword((e.target as HTMLInputElement).value)}
                autoComplete="new-password"
              />
              <button
                type="button"
                class={styles.eyeButton}
                onClick={() => setShowNew(p => !p)}
                aria-label={showNew ? 'Hide password' : 'Show password'}
              >
                {showNew ? (
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M2 2l12 12M6.5 6.6A2 2 0 0 0 9.4 9.5M4.3 4.4C2.9 5.4 1.8 6.6 1 8c1.5 2.8 4.1 4.5 7 4.5 1.1 0 2.1-.3 3-.7M6.5 3.6c.5-.1 1-.1 1.5-.1 2.9 0 5.5 1.7 7 4.5-.6 1.1-1.4 2-2.3 2.7" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                ) : (
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M8 3.5C4.1 3.5 1 8 1 8s3.1 4.5 7 4.5S15 8 15 8s-3.1-4.5-7-4.5z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" />
                    <circle cx="8" cy="8" r="2" stroke="currentColor" stroke-width="1.4" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          <div class={styles.fieldGroup}>
            <label class={styles.fieldLabel} for="confirm-password">Confirm Password</label>
            <div class={styles.inputWrap}>
              <LockIcon class={styles.inputIcon} />
              <input
                id="confirm-password"
                type={showConfirm ? 'text' : 'password'}
                class={styles.inputField}
                placeholder="••••••••"
                value={confirmPassword}
                onInput={(e) => setConfirmPassword((e.target as HTMLInputElement).value)}
                autoComplete="new-password"
              />
              <button
                type="button"
                class={styles.eyeButton}
                onClick={() => setShowConfirm(p => !p)}
                aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
              >
                {showConfirm ? (
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M2 2l12 12M6.5 6.6A2 2 0 0 0 9.4 9.5M4.3 4.4C2.9 5.4 1.8 6.6 1 8c1.5 2.8 4.1 4.5 7 4.5 1.1 0 2.1-.3 3-.7M6.5 3.6c.5-.1 1-.1 1.5-.1 2.9 0 5.5 1.7 7 4.5-.6 1.1-1.4 2-2.3 2.7" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                ) : (
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M8 3.5C4.1 3.5 1 8 1 8s3.1 4.5 7 4.5S15 8 15 8s-3.1-4.5-7-4.5z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" />
                    <circle cx="8" cy="8" r="2" stroke="currentColor" stroke-width="1.4" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          <div class={styles.requirements}>
            <p class={styles.requirementsTitle}>Password requirements:</p>
            <ul class={styles.requirementsList}>
              <li>At least 8 characters</li>
              <li>One uppercase letter</li>
              <li>One lowercase letter</li>
              <li>One number</li>
              <li>One special character</li>
            </ul>
          </div>

          <button type="submit" class={styles.submitBtn} disabled={isSubmitting}>
            {isSubmitting ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
