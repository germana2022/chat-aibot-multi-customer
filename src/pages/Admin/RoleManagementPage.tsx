import type { JSX } from 'preact';
import { useState, useEffect } from 'preact/hooks';
import { route } from 'preact-router';
import { AdminLayout } from '../../components/AdminLayout';
import { RoleService } from '../../services/roleService';
import type { Role } from '../../types/role.types';
import styles from './RoleManagementPage.module.css';

export function RoleManagementPage(): JSX.Element {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadRoles = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await RoleService.getAllRoles();
      setRoles(data);
    } catch (err: any) {
      setError(err?.message || 'Failed to load roles.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRoles();
  }, []);

  const handleDelete = async (role: Role) => {
    if (!confirm(`Delete role "${role.name}"? This action cannot be undone.`)) return;
    try {
      await RoleService.deleteRole(role.id);
      setRoles(prev => prev.filter(r => r.id !== role.id));
    } catch (err: any) {
      alert(err?.message || 'Failed to delete role.');
    }
  };

  const permissionedCount = roles.filter(r => r.permissions.length > 0).length;

  return (
    <AdminLayout>
      <div className={styles.container}>
        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <div className={styles.statIcon}>🔑</div>
            <div className={styles.statInfo}>
              <div className={styles.statLabel}>TOTAL ROLES</div>
              <div className={styles.statValue}>{roles.length}</div>
            </div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statIcon}>✓</div>
            <div className={styles.statInfo}>
              <div className={styles.statLabel}>WITH PERMISSIONS</div>
              <div className={styles.statValue}>{permissionedCount}</div>
            </div>
          </div>
        </div>

        <div className={styles.contentCard}>
          <div className={styles.cardHeader}>
            <h2 className="admin-heading-2">Role Management</h2>
            <button className={styles.addButton} onClick={() => route('/admin/roles/create')}>
              + Add New Role
            </button>
          </div>

          {error ? (
            <div className={styles.errorContainer}>
              <p className={styles.errorText}>{error}</p>
              <button className={styles.retryButton} onClick={loadRoles}>
                Retry
              </button>
            </div>
          ) : loading ? (
            <div className={styles.loadingContainer}>
              <div className={styles.spinner} />
            </div>
          ) : roles.length === 0 ? (
            <div className={styles.emptyContainer}>
              <p className={styles.emptyText}>No roles found.</p>
            </div>
          ) : (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th className={styles.th}>Name</th>
                  <th className={styles.th}>Level</th>
                  <th className={styles.th}>Description</th>
                  <th className={styles.th}>Permissions</th>
                  <th className={styles.th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {roles.map(role => (
                  <tr key={role.id} className={styles.tr}>
                    <td className={styles.td}>
                      <span className={styles.roleName}>{role.name}</span>
                    </td>
                    <td className={styles.td}>
                      <span className={styles.levelBadge}>{role.level}</span>
                    </td>
                    <td className={styles.td}>
                      <span className={styles.description}>{role.description || '—'}</span>
                    </td>
                    <td className={styles.td}>
                      <div className={styles.permissionChips}>
                        {role.permissions.slice(0, 3).map(p => (
                          <span key={p} className={styles.permissionChip}>{p}</span>
                        ))}
                        {role.permissions.length > 3 && (
                          <span className={styles.permissionChipMore}>
                            +{role.permissions.length - 3}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className={styles.td}>
                      <div className={styles.actions}>
                        <button
                          className={styles.editButton}
                          onClick={() => route(`/admin/roles/edit/${role.id}`)}
                        >
                          Edit
                        </button>
                        <button
                          className={styles.deleteButton}
                          onClick={() => handleDelete(role)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
