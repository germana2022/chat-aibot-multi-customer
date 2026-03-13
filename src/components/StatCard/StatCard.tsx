import type { JSX } from 'preact';
import styles from './StatCard.module.css';

interface StatCardProps {
  label: string;
  value: string;
}

export function StatCard({ label, value }: StatCardProps): JSX.Element {
  return (
    <div class={styles.card}>
      <span class={styles.label}>{label}</span>
      <span class={styles.value}>{value}</span>
    </div>
  );
}
