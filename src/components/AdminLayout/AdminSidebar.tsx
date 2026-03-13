import type { JSX } from 'preact';
import { route } from 'preact-router';
import { useAuth } from '../../contexts/AuthContext';
import styles from './AdminSidebar.module.css';

interface AdminSidebarProps {
  isOpen: boolean;
  onToggle: () => void;
}

interface NavItem {
  id: string;
  label: string;
  path: string;
  icon: string;
}

const navItems: NavItem[] = [
  { id: 'users', label: 'Users', path: '/admin/users', icon: '👥' },
  { id: 'customers', label: 'Customers', path: '/admin/customers', icon: '🏢' },
  { id: 'roles', label: 'Roles', path: '/admin/roles', icon: '🔐' },
  { id: 'analytics', label: 'Analytics', path: '/admin/analytics', icon: '📊' },
  { id: 'settings', label: 'Settings', path: '/admin/settings', icon: '⚙️' },
];

/**
 * AdminSidebar Component
 * 
 * Navigation sidebar for admin interface.
 */
export function AdminSidebar({ isOpen, onToggle }: AdminSidebarProps): JSX.Element {
  const { userSession } = useAuth();
  const currentPath = window.location.pathname;

  const handleNavClick = (path: string) => {
    route(path);
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div className={styles.overlay} onClick={onToggle} />
      )}

      {/* Sidebar */}
      <aside className={`${styles.sidebar} ${isOpen ? styles.open : styles.closed}`}>
        {/* Logo/Brand */}
        <div className={styles.brand}>
          <div className={styles.logo}>
            <span className={styles.logoIcon}>🤖</span>
            {isOpen && <span className={styles.logoText}>AI Admin</span>}
          </div>
          {isOpen && <span className={styles.brandSubtitle}>ENTERPRISE SUITE</span>}
        </div>

        {/* Navigation */}
        <nav className={styles.nav}>
          {navItems.map((item) => {
            const isActive = currentPath === item.path;
            
            return (
              <button
                key={item.id}
                className={`${styles.navItem} ${isActive ? styles.active : ''}`}
                onClick={() => handleNavClick(item.path)}
                title={!isOpen ? item.label : undefined}
              >
                <span className={styles.navIcon}>{item.icon}</span>
                {isOpen && <span className={styles.navLabel}>{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* User Profile at Bottom */}
        <div className={styles.userSection}>
          <div className={styles.userProfile}>
            <div className={styles.userAvatar}>
              {userSession?.user.name.charAt(0).toUpperCase() || 'A'}
            </div>
            {isOpen && (
              <div className={styles.userInfo}>
                <div className={styles.userName}>{userSession?.user.name || 'Admin User'}</div>
                <div className={styles.userRole}>{userSession?.customerName || 'System'}</div>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
