import type { JSX } from 'preact';
import { useState, useEffect } from 'preact/hooks';
import { route } from 'preact-router';
import { AdminLayout } from '../../components/AdminLayout';
import { useAuth } from '../../contexts/AuthContext';
import { CustomerService } from '../../services/customerService';
import type { Customer } from '../../types/customer.types';
import styles from './CustomerManagementPage.module.css';

export function CustomerManagementPage(): JSX.Element {
  const { userSession } = useAuth();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const customerId = userSession?.user?.customerId;
    if (!customerId) return;

    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);
        // Read only the customer the current admin belongs to (matches Firestore rule: belongsToCustomer)
        const customer = await CustomerService.getCustomer(customerId);
        setCustomers(customer ? [customer] : []);
      } catch (err: any) {
        setError(err?.message || 'Failed to load customer.');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [userSession?.user?.customerId]);

  const activeCount = customers.filter(c => c.isActive).length;

  return (
    <AdminLayout>
      <div className={styles.container}>
        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <div className={styles.statIcon}>🏢</div>
            <div className={styles.statInfo}>
              <div className={styles.statLabel}>TOTAL CUSTOMERS</div>
              <div className={styles.statValue}>{customers.length}</div>
            </div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statIcon}>✓</div>
            <div className={styles.statInfo}>
              <div className={styles.statLabel}>ACTIVE CUSTOMERS</div>
              <div className={styles.statValue}>{activeCount}</div>
            </div>
          </div>
        </div>

        <div className={styles.contentCard}>
          <div className={styles.cardHeader}>
            <h2 className="admin-heading-2">Customer Management</h2>
            <button className={styles.addButton} onClick={() => route('/admin/customers/create')}>
              + New Customer
            </button>
          </div>

          {error ? (
            <div className={styles.errorContainer}>
              <p className={styles.errorText}>{error}</p>
              <button className={styles.retryButton} onClick={() => window.location.reload()}>
                Retry
              </button>
            </div>
          ) : loading ? (
            <div className={styles.loadingContainer}>
              <div className={styles.spinner} />
            </div>
          ) : customers.length === 0 ? (
            <div className={styles.emptyContainer}>
              <p className={styles.emptyText}>No customers found.</p>
            </div>
          ) : (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th className={styles.th}>Company Name</th>
                  <th className={styles.th}>Status</th>
                  <th className={styles.th}>Max Users</th>
                  <th className={styles.th}>Features</th>
                  <th className={styles.th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {customers.map(customer => (
                  <tr key={customer.id} className={styles.tr}>
                    <td className={styles.td}>
                      <span className={styles.customerName}>{customer.name}</span>
                    </td>
                    <td className={styles.td}>
                      <span className={customer.isActive ? styles.badgeActive : styles.badgeInactive}>
                        {customer.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className={styles.td}>
                      {customer.settings?.maxUsers
                        ? customer.settings.maxUsers >= 1000
                          ? 'Unlimited'
                          : customer.settings.maxUsers
                        : '—'}
                    </td>
                    <td className={styles.td}>
                      {customer.settings?.features?.length
                        ? customer.settings.features.join(', ')
                        : '—'}
                    </td>
                    <td className={styles.td}>
                      <button
                        className={styles.editButton}
                        onClick={() => route(`/admin/customers/edit/${customer.id}`)}
                      >
                        Edit
                      </button>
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
