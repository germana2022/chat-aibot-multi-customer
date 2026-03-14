import type { JSX } from 'preact';
import { useState } from 'preact/hooks';
import { route } from 'preact-router';
import { useAuth } from '../../contexts/AuthContext';
import { AuthService } from '../../services/authService';
import styles from './AdminHeader.module.css';

interface AdminHeaderProps {
  onMenuClick: () => void;
}

/**
 * AdminHeader Component
 * 
 * Top header bar for admin interface with search, notifications, and user menu.
 */
export function AdminHeader({ onMenuClick }: AdminHeaderProps): JSX.Element {
  const { userSession } = useAuth();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleLogout = async () => {
    await AuthService.logout();
    route('/', true);
  };

  const handleSearch = (e: Event) => {
    e.preventDefault();
    // TODO: Implement search functionality
    console.log('Search query:', searchQuery);
  };

  const toggleUserMenu = () => {
    setIsUserMenuOpen(!isUserMenuOpen);
  };

  // Get user initials for avatar
  const userInitials = userSession?.user.name
    .split(' ')
    .map(n => n.charAt(0))
    .join('')
    .toUpperCase()
    .substring(0, 2) || 'AD';

  return (
    <header className={styles.header}>
      {/* Left Section - Menu & Page Title */}
      <div className={styles.leftSection}>
        <button 
          className={styles.menuButton}
          onClick={onMenuClick}
          aria-label="Toggle menu"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 12h18M3 6h18M3 18h18" />
          </svg>
        </button>

        <div className={styles.pageInfo}>
          <h1 className={styles.pageTitle}>User Management</h1>
          <p className={styles.pageSubtitle}>Manage global user accounts, permissions, and status.</p>
        </div>
      </div>

      {/* Right Section - Search, Actions, Profile */}
      <div className={styles.rightSection}>
        {/* Search Bar */}
        <form className={styles.searchForm} onSubmit={handleSearch}>
          <div className={styles.searchWrapper}>
            <svg className={styles.searchIcon} width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M9 17A8 8 0 1 0 9 1a8 8 0 0 0 0 16zM18 18l-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
            <input
              type="text"
              className={styles.searchInput}
              placeholder="Search resources..."
              value={searchQuery}
              onInput={(e) => setSearchQuery((e.target as HTMLInputElement).value)}
            />
          </div>
        </form>

        {/* Notification Button */}
        <button className={styles.iconButton} aria-label="Notifications">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M15 7a5 5 0 1 0-10 0c0 5-2 7-2 7h14s-2-2-2-7zM11.73 17a2 2 0 0 1-3.46 0" strokeLinecap="round"/>
          </svg>
          <span className={styles.notificationBadge}>3</span>
        </button>

        {/* Help Button */}
        <button className={styles.iconButton} aria-label="Help">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="10" cy="10" r="9" />
            <path d="M7.5 7.5A2.5 2.5 0 0 1 12 8c0 1.5-2 2-2 2M10 14h.01" strokeLinecap="round"/>
          </svg>
        </button>

        {/* Logout Button */}
        <button className={styles.logoutButton} onClick={handleLogout} aria-label="Logout">
          <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M13 5l5 5-5 5M18 10H8M8 3H4a1 1 0 00-1 1v12a1 1 0 001 1h4" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Logout
        </button>

        {/* User Profile Dropdown */}
        <div className={styles.userMenuContainer}>
          <button 
            className={styles.userButton}
            onClick={toggleUserMenu}
            aria-label="User menu"
          >
            <div className={styles.userAvatarSmall}>
              {userInitials}
            </div>
          </button>

          {isUserMenuOpen && (
            <>
              <div className={styles.menuOverlay} onClick={toggleUserMenu} />
              <div className={styles.userMenu}>
                <div className={styles.userMenuHeader}>
                  <div className={styles.userAvatarLarge}>
                    {userInitials}
                  </div>
                  <div className={styles.userMenuInfo}>
                    <div className={styles.userMenuName}>{userSession?.user.name}</div>
                    <div className={styles.userMenuEmail}>{userSession?.user.email}</div>
                  </div>
                </div>

                <div className={styles.userMenuDivider} />

                <div className={styles.userMenuItems}>
                  <button className={styles.userMenuItem} onClick={() => route('/chat')}>
                    <span>💬</span>
                    <span>Chat Interface</span>
                  </button>
                  <button className={styles.userMenuItem}>
                    <span>⚙️</span>
                    <span>Settings</span>
                  </button>
                  <button className={styles.userMenuItem}>
                    <span>👤</span>
                    <span>Profile</span>
                  </button>
                </div>

                <div className={styles.userMenuDivider} />

                <button className={styles.userMenuItemDanger} onClick={handleLogout}>
                  <span>🚪</span>
                  <span>Logout</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
