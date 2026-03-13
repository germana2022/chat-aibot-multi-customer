import type { JSX } from 'preact';
import styles from './Button.module.css';

interface ButtonProps {
  children: JSX.Element | JSX.Element[] | string;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  disabled?: boolean;
  loading?: boolean;
  leftIcon?: JSX.Element;
  rightIcon?: JSX.Element;
  onClick?: (e: MouseEvent) => void;
  type?: 'button' | 'submit' | 'reset';
  className?: string;
}

/**
 * Button Component
 * 
 * Reusable button with multiple variants, sizes, and states.
 */
export function Button({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  disabled = false,
  loading = false,
  leftIcon,
  rightIcon,
  onClick,
  type = 'button',
  className = '',
}: ButtonProps): JSX.Element {
  const variantClass = styles[variant];
  const sizeClass = styles[size];
  const fullWidthClass = fullWidth ? styles.fullWidth : '';
  const loadingClass = loading ? styles.loading : '';

  const handleClick = (e: MouseEvent) => {
    if (!disabled && !loading && onClick) {
      onClick(e);
    }
  };

  return (
    <button
      type={type}
      className={`${styles.button} ${variantClass} ${sizeClass} ${fullWidthClass} ${loadingClass} ${className}`}
      onClick={handleClick}
      disabled={disabled || loading}
    >
      {loading && (
        <span className={styles.spinner}>
          <svg className={styles.spinnerSvg} viewBox="0 0 24 24">
            <circle 
              className={styles.spinnerCircle} 
              cx="12" 
              cy="12" 
              r="10" 
              fill="none" 
              strokeWidth="3"
            />
          </svg>
        </span>
      )}
      
      {!loading && leftIcon && <span className={styles.icon}>{leftIcon}</span>}
      
      <span className={styles.content}>{children}</span>
      
      {!loading && rightIcon && <span className={styles.icon}>{rightIcon}</span>}
    </button>
  );
}
