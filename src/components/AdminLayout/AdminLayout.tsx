import type { JSX } from 'preact';
import { useState } from 'preact/hooks';
import { AdminSidebar } from './AdminSidebar';
import { AdminHeader } from './AdminHeader';
import styles from './AdminLayout.module.css';

interface AdminLayoutProps {
  children: JSX.Element | JSX.Element[];
}

/**
 * AdminLayout Component
 * 
 * Main layout wrapper for admin pages.
 * Includes sidebar navigation, header, and content area.
 */
export function AdminLayout({ children }: AdminLayoutProps): JSX.Element {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  return (
    <div className={`admin-container ${styles.layout}`}>
      <AdminSidebar isOpen={isSidebarOpen} onToggle={toggleSidebar} />
      
      <div className={styles.mainContent}>
        <AdminHeader onMenuClick={toggleSidebar} />
        
        <main className={styles.content}>
          {children}
        </main>
      </div>
    </div>
  );
}
