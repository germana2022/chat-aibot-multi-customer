import type { JSX } from 'preact';
import { useState } from 'preact/hooks';
import { route } from 'preact-router';
import { AuthService } from '../../services/authService';
import LoginLogoIcon from '../../assets/icons/login-logo.svg?react';
import EmailIcon from '../../assets/icons/email.svg?react';
import LockIcon from '../../assets/icons/lock.svg?react';
import GoogleIcon from '../../assets/icons/google.svg?react';
import GithubIcon from '../../assets/icons/github.svg?react';
import styles from './LoginPage.module.css';

export function LoginPage(): JSX.Element {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      // Use AuthService to login with Firebase
      const response = await AuthService.login({ email, password });
      
      if (response.success) {
        const isAdmin = response.userSession?.roleNames.includes('Admin');
        route(isAdmin ? '/admin/users' : '/chat');
      } else {
        setError(response.error || 'Login failed. Please try again.');
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div class={styles.page}>
      {/* Card */}
      <div class={styles.card}>
        {/* Header */}
        <div class={styles.header}>
          <div class={styles.logoWrap}>
            <LoginLogoIcon class={styles.logoImg} />
          </div>
          <h1 class={styles.title}>Welcome back</h1>
          <p class={styles.subtitle}>Enter your credentials to access your account</p>
        </div>

        {/* Form */}
        <form class={styles.form} onSubmit={handleSubmit}>
          {/* Error Message */}
          {error && (
            <div style={{
              padding: '12px',
              marginBottom: '16px',
              backgroundColor: '#fee',
              border: '1px solid #fcc',
              borderRadius: '6px',
              color: '#c33',
              fontSize: '14px'
            }}>
              {error}
            </div>
          )}

          {/* Email */}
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
              />
            </div>
          </div>

          {/* Password */}
          <div class={styles.fieldGroup}>
            <div class={styles.fieldLabelRow}>
              <label class={styles.fieldLabel} for="password">Password</label>
              <a href="/forgot-password" class={styles.forgotLink}>Forgot password?</a>
            </div>
            <div class={styles.inputWrap}>
              <LockIcon class={styles.inputIcon} />
              <input
                id="password"
                type="password"
                class={styles.inputField}
                placeholder="••••••••"
                value={password}
                onInput={(e) => setPassword((e.target as HTMLInputElement).value)}
                autoComplete="current-password"
              />
            </div>
          </div>

          {/* Remember Me */}
          <div class={styles.rememberRow}>
            <input
              id="remember"
              type="checkbox"
              class={styles.checkbox}
              checked={rememberMe}
              onChange={(e) => setRememberMe((e.target as HTMLInputElement).checked)}
            />
            <label class={styles.rememberLabel} for="remember">Remember me</label>
          </div>

          {/* Sign In Button */}
          <button type="submit" class={styles.signInBtn} disabled={isLoading}>
            {isLoading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        {/* Divider */}
        <div class={styles.dividerSection}>
          <div class={styles.dividerLine} />
          <span class={styles.dividerText}>Or continue with</span>
        </div>

        {/* Social Buttons */}
        <div class={styles.socialRow}>
          <button type="button" class={styles.socialBtn} aria-label="Sign in with Google">
            <GoogleIcon class={styles.socialIcon} />
            Google
          </button>
          <button type="button" class={styles.socialBtn} aria-label="Sign in with GitHub">
            <GithubIcon class={styles.githubIcon} />
            GitHub
          </button>
        </div>
      </div>

      {/* Footer */}
      <p class={styles.footer}>
        Don't have an account?{' '}
        <a href="#" class={styles.signUpLink}>Sign up</a>
      </p>
    </div>
  );
}
