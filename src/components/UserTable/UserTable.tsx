import type { JSX } from 'preact';
import { useState } from 'preact/hooks';
import type { User } from '../../types/user.types';
import type { RoleName } from '../../types/role.types';
import { UserTableRow } from './UserTableRow';
import styles from './UserTable.module.css';

interface UserTableProps {
  users: User[];
  roles: Record<string, RoleName>; // Map of roleId to roleName
  loading?: boolean;
  onEdit?: (user: User) => void;
  onDeactivate?: (user: User) => void;
  onDelete?: (user: User) => void;
}

type SortField = 'name' | 'email' | 'lastLoginAt';
type SortDirection = 'asc' | 'desc';

/**
 * UserTable Component
 * 
 * Displays a table of users with sorting, filtering, and actions.
 */
export function UserTable({
  users,
  roles,
  loading = false,
  onEdit,
  onDeactivate,
  onDelete,
}: UserTableProps): JSX.Element {
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      // Toggle direction
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      // New field, default to ascending
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const sortedUsers = [...users].sort((a, b) => {
    let aValue: any;
    let bValue: any;

    switch (sortField) {
      case 'name':
        aValue = a.name.toLowerCase();
        bValue = b.name.toLowerCase();
        break;
      case 'email':
        aValue = a.email.toLowerCase();
        bValue = b.email.toLowerCase();
        break;
      case 'lastLoginAt':
        aValue = a.lastLoginAt?.getTime() || 0;
        bValue = b.lastLoginAt?.getTime() || 0;
        break;
      default:
        return 0;
    }

    if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
    if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className={styles.sortIconInactive}>
          <path d="M4 6l4-4 4 4M4 10l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      );
    }

    if (sortDirection === 'asc') {
      return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className={styles.sortIconActive}>
          <path d="M4 10l4-4 4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      );
    }

    return (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className={styles.sortIconActive}>
        <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    );
  };

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner} />
        <p className="admin-body-sm">Loading users...</p>
      </div>
    );
  }

  if (users.length === 0) {
    return (
      <div className={styles.emptyContainer}>
        <div className={styles.emptyIcon}>👥</div>
        <h3 className="admin-heading-3">No users found</h3>
        <p className="admin-body-sm" style={{ marginTop: 'var(--admin-space-2)' }}>
          Get started by adding your first user.
        </p>
      </div>
    );
  }

  return (
    <div className={styles.tableContainer}>
      <table className={styles.table}>
        <thead className={styles.thead}>
          <tr>
            <th className={styles.th}>
              <button 
                className={styles.sortButton}
                onClick={() => handleSort('name')}
              >
                NAME
                {getSortIcon('name')}
              </button>
            </th>
            <th className={styles.th}>
              <button 
                className={styles.sortButton}
                onClick={() => handleSort('email')}
              >
                EMAIL
                {getSortIcon('email')}
              </button>
            </th>
            <th className={styles.th}>ROLE</th>
            <th className={styles.th}>STATUS</th>
            <th className={styles.th}>
              <button 
                className={styles.sortButton}
                onClick={() => handleSort('lastLoginAt')}
              >
                LAST ACTIVE
                {getSortIcon('lastLoginAt')}
              </button>
            </th>
            <th className={styles.thActions}>ACTIONS</th>
          </tr>
        </thead>
        <tbody className={styles.tbody}>
          {sortedUsers.map((user) => (
            <UserTableRow
              key={user.id}
              user={user}
              roles={roles}
              onEdit={onEdit}
              onDeactivate={onDeactivate}
              onDelete={onDelete}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
