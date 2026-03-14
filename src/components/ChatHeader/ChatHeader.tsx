import type { JSX } from 'preact';
import { route } from 'preact-router';
import ShareIcon from '../../assets/icons/share.svg?react';
import StarIcon from '../../assets/icons/star.svg?react';
import { useAuth } from '../../contexts/AuthContext';
import styles from './ChatHeader.module.css';

interface ChatHeaderProps {
  title: string;
}

export function ChatHeader({ title }: ChatHeaderProps): JSX.Element {
  const { logout } = useAuth();
  const handleLogout = async () => {
    await logout();
    route('/');
  };

  return (
    <header class={styles.header}>
      <h1 class={styles.title}>{title}</h1>
      <div class={styles.actions}>
        <button class={styles.actionBtn} aria-label="Share">
          <ShareIcon class={styles.actionIcon} />
        </button>
        <button class={styles.actionBtn} aria-label="Star">
          <StarIcon class={styles.actionIcon} />
        </button>
        <button class={styles.actionBtn} aria-label="Logout" onClick={handleLogout}>
          <svg class={styles.actionIcon} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M13 5l5 5-5 5M18 10H8M8 3H4a1 1 0 00-1 1v12a1 1 0 001 1h4" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>
    </header>
  );
}
