import type { JSX } from 'preact';
import { useState, useEffect, useRef } from 'preact/hooks';
import type { User } from '../../types/user.types';
import styles from './UserActionMenu.module.css';

interface UserActionMenuProps {
  user: User;
  onEdit?: (user: User) => void;
  onDeactivate?: (user: User) => void;
  onDelete?: (user: User) => void;
}

/**
 * UserActionMenu Component
 * 
 * Three-dot menu with actions for a user row.
 */
export function UserActionMenu({
  user,
  onEdit,
  onDeactivate,
  onDelete,
}: UserActionMenuProps): JSX.Element {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Close menu when clicking outside
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuRef.current &&
        buttonRef.current &&
        !menuRef.current.contains(event.target as Node) &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleToggle = () => {
    setIsOpen(!isOpen);
  };

  const handleEdit = () => {
    setIsOpen(false);
    onEdit?.(user);
  };

  const handleDeactivate = () => {
    setIsOpen(false);
    onDeactivate?.(user);
  };

  const handleDelete = () => {
    setIsOpen(false);
    onDelete?.(user);
  };

  return (
    <div className={styles.container}>
      <button
        ref={buttonRef}
        className={styles.menuButton}
        onClick={handleToggle}
        aria-label="User actions"
        aria-expanded={isOpen}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <circle cx="8" cy="3" r="1.5" fill="currentColor" />
          <circle cx="8" cy="8" r="1.5" fill="currentColor" />
          <circle cx="8" cy="13" r="1.5" fill="currentColor" />
        </svg>
      </button>

      {isOpen && (
        <div ref={menuRef} className={styles.menu}>
          <button className={styles.menuItem} onClick={handleEdit}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path
                d="M11.333 2A1.886 1.886 0 0 1 14 4.667l-9 9-3.667.666.667-3.666 9-9Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Edit User
          </button>

          <button 
            className={`${styles.menuItem} ${user.isActive ? styles.menuItemWarning : ''}`}
            onClick={handleDeactivate}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path
                d="M8 14.667A6.667 6.667 0 1 0 8 1.333a6.667 6.667 0 0 0 0 13.334Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M8 5.333V8M8 10.667h.007"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {user.isActive ? 'Deactivate User' : 'Activate User'}
          </button>

          <div className={styles.menuDivider} />

          <button className={`${styles.menuItem} ${styles.menuItemDanger}`} onClick={handleDelete}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path
                d="M2 4h12M5.333 4V2.667a1.333 1.333 0 0 1 1.334-1.334h2.666a1.333 1.333 0 0 1 1.334 1.334V4m2 0v9.333a1.333 1.333 0 0 1-1.334 1.334H4.667a1.333 1.333 0 0 1-1.334-1.334V4h9.334Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Delete User
          </button>
        </div>
      )}
    </div>
  );
}
