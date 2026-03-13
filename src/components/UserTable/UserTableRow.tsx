import type { JSX } from 'preact';
import type { User } from '../../types/user.types';
import type { RoleName } from '../../types/role.types';
import { Avatar } from '../Avatar';
import { RoleBadge } from '../RoleBadge';
import { StatusIndicator } from '../StatusIndicator';
import { UserActionMenu } from './UserActionMenu';
import styles from './UserTableRow.module.css';

interface UserTableRowProps {
  user: User;
  roles: Record<string, RoleName>; // Map of roleId to roleName
  onEdit?: (user: User) => void;
  onDeactivate?: (user: User) => void;
  onDelete?: (user: User) => void;
}

/**
 * UserTableRow Component
 * 
 * Displays a single user row in the UserTable.
 */
export function UserTableRow({
  user,
  roles,
  onEdit,
  onDeactivate,
  onDelete,
}: UserTableRowProps): JSX.Element {
  // Get primary role (first roleId)
  const primaryRoleId = user.roleIds[0];
  const roleName = primaryRoleId ? roles[primaryRoleId] || 'Common User' : 'Common User';
  
  // Convert isActive to status for StatusIndicator
  const status: 'active' | 'inactive' | 'suspended' = user.isActive ? 'active' : 'inactive';

  const formatLastActive = (date: Date | null): string => {
    if (!date) return 'Never';

    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    // Format as date
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined 
    });
  };

  return (
    <tr className={styles.row}>
      <td className={styles.tdName}>
        <div className={styles.nameCell}>
          <Avatar name={user.name} size="sm" />
          <div className={styles.nameInfo}>
            <div className={styles.name}>{user.name}</div>
          </div>
        </div>
      </td>
      <td className={styles.td}>
        <span className={styles.email}>{user.email}</span>
      </td>
      <td className={styles.td}>
        <RoleBadge role={roleName} size="sm" />
      </td>
      <td className={styles.td}>
        <StatusIndicator status={status} showLabel />
      </td>
      <td className={styles.td}>
        <span className={styles.lastActive}>{formatLastActive(user.lastLoginAt || null)}</span>
      </td>
      <td className={styles.tdActions}>
        <UserActionMenu
          user={user}
          onEdit={onEdit}
          onDeactivate={onDeactivate}
          onDelete={onDelete}
        />
      </td>
    </tr>
  );
}
