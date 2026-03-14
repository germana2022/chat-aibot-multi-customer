import type { JSX } from 'preact';
import { useState, useEffect, useRef } from 'preact/hooks';
import type { Role } from '../../types/role.types';
import styles from './RoleMultiSelect.module.css';

interface RoleMultiSelectProps {
  roles: Role[];
  selected: string[];
  onChange: (ids: string[]) => void;
  error?: string;
  placeholder?: string;
}

export function RoleMultiSelect({
  roles,
  selected,
  onChange,
  error,
  placeholder = 'Select roles...',
}: RoleMultiSelectProps): JSX.Element {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const unselectedRoles = roles.filter(r => !selected.includes(r.id));

  const addRole = (roleId: string) => {
    onChange([...selected, roleId]);
  };

  const removeRole = (roleId: string) => {
    onChange(selected.filter(id => id !== roleId));
  };

  const toggleOpen = () => setIsOpen(prev => !prev);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const selectedRoles = roles.filter(r => selected.includes(r.id));

  return (
    <div
      ref={containerRef}
      className={`${styles.container}${error ? ` ${styles.containerError}` : ''}`}
    >
      <div className={styles.field} onClick={toggleOpen}>
        <div className={styles.chipsArea}>
          {selectedRoles.length === 0 && (
            <span className={styles.placeholder}>{placeholder}</span>
          )}
          {selectedRoles.map(role => (
            <span key={role.id} className={styles.chip}>
              {role.name}
              <button
                type="button"
                className={styles.chipRemove}
                onClick={(e) => {
                  e.stopPropagation();
                  removeRole(role.id);
                }}
                aria-label={`Remove ${role.name}`}
              >
                ×
              </button>
            </span>
          ))}
        </div>
        <button
          type="button"
          className={`${styles.arrow}${isOpen ? ` ${styles.arrowOpen}` : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            toggleOpen();
          }}
          aria-label="Toggle role dropdown"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M4 6l4 4 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
      </div>

      {isOpen && (
        <div className={styles.dropdown}>
          {unselectedRoles.length === 0 ? (
            <div className={styles.emptyOption}>All roles selected</div>
          ) : (
            unselectedRoles.map(role => (
              <button
                key={role.id}
                type="button"
                className={styles.option}
                onClick={() => {
                  addRole(role.id);
                  if (unselectedRoles.length === 1) setIsOpen(false);
                }}
              >
                {role.name}
                {role.description && (
                  <span className={styles.optionDesc}>{role.description}</span>
                )}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
