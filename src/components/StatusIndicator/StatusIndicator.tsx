import type { JSX } from 'preact';
import styles from './StatusIndicator.module.css';

export type UserStatus = 'active' | 'inactive' | 'suspended';

interface StatusIndicatorProps {
  status: UserStatus;
  showLabel?: boolean;
  size?: 'sm' | 'md';
}

/**
 * StatusIndicator Component
 * 
 * Displays a color-coded status indicator with optional label.
 */
export function StatusIndicator({ 
  status, 
  showLabel = true,
  size = 'md'
}: StatusIndicatorProps): JSX.Element {
  const getStatusClass = (): string => {
    switch (status) {
      case 'active':
        return styles.active;
      case 'inactive':
        return styles.inactive;
      case 'suspended':
        return styles.suspended;
      default:
        return styles.inactive;
    }
  };

  const getStatusLabel = (): string => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  const sizeClass = size === 'sm' ? styles.sm : styles.md;
  const statusClass = getStatusClass();

  return (
    <span className={`${styles.indicator} ${sizeClass} ${statusClass}`}>
      <span className={styles.dot} />
      {showLabel && <span className={styles.label}>{getStatusLabel()}</span>}
    </span>
  );
}
