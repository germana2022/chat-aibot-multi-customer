import type { JSX } from 'preact';
import { useState, useEffect } from 'preact/hooks';
import { AdminLayout } from '../../components/AdminLayout';
import { UserTable } from '../../components/UserTable';
import { Pagination } from '../../components/Pagination';
import { useAuth } from '../../contexts/AuthContext';
import { UserService } from '../../services/userService';
import { RoleService } from '../../services/roleService';
import type { User } from '../../types/user.types';
import type { RoleName } from '../../types/role.types';
import styles from './UserManagementPage.module.css';

const ITEMS_PER_PAGE = 10;

/**
 * User Management Page
 * 
 * Admin page for managing users with full CRUD operations.
 */
export function UserManagementPage(): JSX.Element {
  const { userSession } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Record<string, RoleName>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  // Debug: Log session info
  useEffect(() => {
    console.log('UserManagementPage - userSession:', {
      hasSession: !!userSession,
      hasUser: !!userSession?.user,
      customerId: userSession?.user?.customerId,
      userName: userSession?.user?.name,
    });
  }, [userSession]);

  // Load users and roles
  useEffect(() => {
    if (!userSession?.user?.customerId) {
      console.warn('UserManagementPage - No customerId available');
      setLoading(false);
      return;
    }

    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Load users and roles in parallel
        const [usersData, rolesData] = await Promise.all([
          UserService.getUsersByCustomer(userSession.user.customerId),
          RoleService.getAllRoles(),
        ]);

        setUsers(usersData);

        // Create role map: roleId -> roleName
        const roleMap: Record<string, RoleName> = {};
        rolesData.forEach((role) => {
          roleMap[role.id] = role.name;
        });
        setRoles(roleMap);
      } catch (err: any) {
        console.error('Error loading data:', err);
        
        // Provide more specific error messages
        let errorMessage = 'Failed to load users. ';
        if (err?.code === 'permission-denied') {
          errorMessage += 'Permission denied. Check Firestore security rules.';
        } else if (err?.message) {
          errorMessage += err.message;
        } else {
          errorMessage += 'Please try again.';
        }
        
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [userSession?.user?.customerId]);

  // Pagination
  const totalPages = Math.ceil(users.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const paginatedUsers = users.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // Action handlers
  const handleEdit = (user: User) => {
    console.log('Edit user:', user);
    // TODO: Open edit modal (Phase 5)
    alert(`Edit user: ${user.name}\n\nThis will open a modal in Phase 5!`);
  };

  const handleDeactivate = async (user: User) => {
    if (!userSession?.user?.customerId) return;

    const newIsActive = !user.isActive;
    const action = newIsActive ? 'activate' : 'deactivate';

    if (!confirm(`Are you sure you want to ${action} ${user.name}?`)) {
      return;
    }

    try {
      if (newIsActive) {
        await UserService.updateUser(user.id, { isActive: true });
      } else {
        await UserService.deactivateUser(user.id);
      }

      // Update local state
      setUsers(
        users.map((u) =>
          u.id === user.id ? { ...u, isActive: newIsActive } : u
        )
      );
    } catch (err) {
      console.error(`Error ${action}ing user:`, err);
      alert(`Failed to ${action} user. Please try again.`);
    }
  };

  const handleDelete = async (user: User) => {
    if (!userSession?.user?.customerId) return;

    if (!confirm(`Are you sure you want to delete ${user.name}?\n\nThis action cannot be undone.`)) {
      return;
    }

    try {
      await UserService.deleteUser(user.id);

      // Update local state
      setUsers(users.filter((u) => u.id !== user.id));

      // Adjust page if needed
      if (paginatedUsers.length === 1 && currentPage > 1) {
        setCurrentPage(currentPage - 1);
      }
    } catch (err) {
      console.error('Error deleting user:', err);
      alert('Failed to delete user. Please try again.');
    }
  };

  // Calculate stats
  const totalUsers = users.length;
  const activeUsers = users.filter((u) => u.isActive).length;
  const uniqueRoles = new Set(users.flatMap((u) => u.roleIds)).size;

  // Show message if not authenticated
  if (!userSession) {
    return (
      <AdminLayout>
        <div className={styles.container}>
          <div className={styles.contentCard}>
            <div className={styles.errorContainer}>
              <p className={styles.errorText}>Loading user session...</p>
            </div>
          </div>
        </div>
      </AdminLayout>
    );
  }

  if (!userSession.user?.customerId) {
    return (
      <AdminLayout>
        <div className={styles.container}>
          <div className={styles.contentCard}>
            <div className={styles.errorContainer}>
              <h3 className="admin-heading-3">⚠️ Configuration Error</h3>
              <p className={styles.errorText}>
                User session is missing customer information. Please contact support.
              </p>
            </div>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className={styles.container}>
        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <div className={styles.statIcon}>👥</div>
            <div className={styles.statInfo}>
              <div className={styles.statLabel}>TOTAL USERS</div>
              <div className={styles.statValue}>{totalUsers}</div>
            </div>
          </div>

          <div className={styles.statCard}>
            <div className={styles.statIcon}>✓</div>
            <div className={styles.statInfo}>
              <div className={styles.statLabel}>ACTIVE USERS</div>
              <div className={styles.statValue}>{activeUsers}</div>
            </div>
          </div>

          <div className={styles.statCard}>
            <div className={styles.statIcon}>🔐</div>
            <div className={styles.statInfo}>
              <div className={styles.statLabel}>ACTIVE ROLES</div>
              <div className={styles.statValue}>{uniqueRoles}</div>
            </div>
          </div>
        </div>

        <div className={styles.contentCard}>
          <div className={styles.cardHeader}>
            <h2 className="admin-heading-2">User Management</h2>
            <button className={styles.addButton}>
              + Add New User
            </button>
          </div>

          {error ? (
            <div className={styles.errorContainer}>
              <p className={styles.errorText}>{error}</p>
              <button
                className={styles.retryButton}
                onClick={() => window.location.reload()}
              >
                Retry
              </button>
            </div>
          ) : (
            <>
              <UserTable
                users={paginatedUsers}
                roles={roles}
                loading={loading}
                onEdit={handleEdit}
                onDeactivate={handleDeactivate}
                onDelete={handleDelete}
              />

              {!loading && users.length > 0 && (
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={handlePageChange}
                  itemsPerPage={ITEMS_PER_PAGE}
                  totalItems={totalUsers}
                />
              )}
            </>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
