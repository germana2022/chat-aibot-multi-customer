import type { JSX } from 'preact';
import ShareIcon from '../../assets/icons/share.svg?react';
import StarIcon from '../../assets/icons/star.svg?react';
import styles from './ChatHeader.module.css';

interface ChatHeaderProps {
  title: string;
}

export function ChatHeader({ title }: ChatHeaderProps): JSX.Element {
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
      </div>
    </header>
  );
}
