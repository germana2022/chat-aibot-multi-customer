import type { JSX } from 'preact';
import type { RoleName } from '../../types/role.types';
import styles from './RoleBadge.module.css';

interface RoleBadgeProps {
  role: RoleName;
  size?: 'sm' | 'md';
}

/**
 * RoleBadge Component
 * 
 * Displays a color-coded badge for user roles.
 * Maps role names to specific colors.
 */
export function RoleBadge({ role, size = 'md' }: RoleBadgeProps): JSX.Element {
  const getRoleClass = (roleName: RoleName): string => {
    switch (roleName) {
      case 'Admin':
        return styles.admin;
      case 'Manager':
        return styles.manager;
      case 'Supervisor':
        return styles.supervisor;
      case 'Common User':
        return styles.user;
      default:
        return styles.user;
    }
  };

  const sizeClass = size === 'sm' ? styles.sm : styles.md;
  const roleClass = getRoleClass(role);

  return (
    <span className={`${styles.badge} ${sizeClass} ${roleClass}`}>
      {role}
    </span>
  );
}
