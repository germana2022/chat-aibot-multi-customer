import type { JSX } from 'preact';
import { useState } from 'preact/hooks';
import LoginLogoIcon from '../../assets/icons/login-logo.svg?react';
import EmailIcon from '../../assets/icons/email.svg?react';
import { PasswordResetService } from '../../services/passwordResetService';
import styles from './ForgotPasswordPage.module.css';

interface ForgotPasswordPageProps {
  path?: string;
}

export function ForgotPasswordPage(_props: ForgotPasswordPageProps): JSX.Element {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [networkError, setNetworkError] = useState('');

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    setNetworkError('');
    setIsLoading(true);

    try {
      await PasswordResetService.requestPasswordReset(email);
      setSubmitted(true);
    } catch {
      setNetworkError('A network error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div class={styles.page}>
      <div class={styles.card}>
        <div class={styles.header}>
          <div class={styles.logoWrap}>
            <LoginLogoIcon class={styles.logoImg} />
          </div>
          <h1 class={styles.title}>Forgot password?</h1>
          <p class={styles.subtitle}>
            {submitted
              ? 'Check your email for a reset link.'
              : 'Enter your email and we\'ll send you a reset link.'}
          </p>
        </div>

        {submitted ? (
          <div class={styles.successMessage} role="alert">
            If an account with that email exists, a password reset link has been sent. The link expires in 30 minutes.
          </div>
        ) : (
          <form class={styles.form} onSubmit={handleSubmit}>
            {networkError && (
              <div class={styles.errorBanner} role="alert">
                {networkError}
              </div>
            )}

            <div class={styles.fieldGroup}>
              <label class={styles.fieldLabel} for="email">Email</label>
              <div class={styles.inputWrap}>
                <EmailIcon class={styles.inputIcon} />
                <input
                  id="email"
                  type="email"
                  class={styles.inputField}
                  placeholder="name@company.com"
                  value={email}
                  onInput={(e) => setEmail((e.target as HTMLInputElement).value)}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <button type="submit" class={styles.submitBtn} disabled={isLoading}>
              {isLoading ? 'Sending...' : 'Send Reset Link'}
            </button>
          </form>
        )}

        <a href="/" class={styles.backLink}>
          ← Back to Login
        </a>
      </div>
    </div>
  );
}
