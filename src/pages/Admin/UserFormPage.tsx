import type { JSX } from 'preact';
import { useState, useEffect } from 'preact/hooks';
import { route } from 'preact-router';
import { AdminLayout } from '../../components/AdminLayout';
import { RoleMultiSelect } from '../../components/RoleMultiSelect/RoleMultiSelect';
import { UserService } from '../../services/userService';
import { CustomerService } from '../../services/customerService';
import { RoleService } from '../../services/roleService';
import { PasswordResetService } from '../../services/passwordResetService';
import { useAuth } from '../../contexts/AuthContext';
import type { Customer } from '../../types/customer.types';
import type { Role } from '../../types/role.types';
import styles from './UserFormPage.module.css';

interface UserFormPageProps {
  path?: string;
  id?: string;
}

interface FormData {
  name: string;
  email: string;
  password: string;
  customerId: string;
  roleIds: string[];
  isActive: boolean;
}

interface FormErrors {
  name?: string;
  email?: string;
  password?: string;
  customerId?: string;
  roleIds?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function UserFormPage({ id }: UserFormPageProps): JSX.Element {
  const isEdit = Boolean(id);
  const { userSession } = useAuth();

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [resetLinkSending, setResetLinkSending] = useState(false);
  const [resetLinkStatus, setResetLinkStatus] = useState<string | null>(null);

  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    password: '',
    customerId: '',
    roleIds: [],
    isActive: true,
  });
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setLoadError(null);

        const adminCustomerId = userSession?.user?.customerId;
        if (!adminCustomerId) {
          setLoadError('Unable to determine your customer. Please try again.');
          return;
        }

        const [customerData, rolesData] = await Promise.all([
          CustomerService.getCustomer(adminCustomerId),
          RoleService.getAllRoles(),
        ]);

        setCustomers(customerData ? [customerData] : []);
        setRoles(rolesData);

        if (isEdit && id) {
          const user = await UserService.getUser(id);
          if (user) {
            setFormData({
              name: user.name,
              email: user.email,
              password: '',
              customerId: user.customerId,
              roleIds: user.roleIds,
              isActive: user.isActive,
            });
          } else {
            setLoadError('User not found.');
          }
        }
      } catch (err: any) {
        setLoadError(err?.message || 'Failed to load data.');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id, isEdit]);

  const validate = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.name.trim() || formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters.';
    }
    if (!formData.email.trim() || !EMAIL_REGEX.test(formData.email)) {
      newErrors.email = 'Enter a valid email address.';
    }
    if (!isEdit && (!formData.password || formData.password.length < 8)) {
      newErrors.password = 'Password must be at least 8 characters.';
    }
    if (!formData.customerId) {
      newErrors.customerId = 'Select a customer.';
    }
    if (formData.roleIds.length === 0) {
      newErrors.roleIds = 'Select at least one role.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSendResetLink = async () => {
    setResetLinkSending(true);
    setResetLinkStatus(null);
    try {
      await PasswordResetService.requestPasswordReset(formData.email);
      setResetLinkStatus('Reset link sent. Check the user\'s email.');
    } catch {
      setResetLinkStatus('Failed to send reset link. Please try again.');
    } finally {
      setResetLinkSending(false);
    }
  };

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    setSaveError(null);

    try {
      if (isEdit && id) {
        await UserService.updateUser(id, {
          name: formData.name,
          email: formData.email,
          roleIds: formData.roleIds,
          isActive: formData.isActive,
        });
      } else {
        await UserService.createUser({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          customerId: formData.customerId,
          roleIds: formData.roleIds,
          isActive: formData.isActive,
        });
      }
      route('/admin/users');
    } catch (err: any) {
      setSaveError(err?.message || 'Failed to save user. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className={styles.loadingContainer}>
          <div className={styles.spinner} />
        </div>
      </AdminLayout>
    );
  }

  if (loadError) {
    return (
      <AdminLayout>
        <div className={styles.container}>
          <div className={styles.formCard}>
            <div className={styles.section}>
              <p className={styles.errorText}>{loadError}</p>
              <button
                className={styles.backButton}
                onClick={() => route('/admin/users')}
                style={{ marginTop: '12px' }}
              >
                ← Back to Users
              </button>
            </div>
          </div>
        </div>
      </AdminLayout>
    );
  }

  const pageTitle = isEdit ? 'Edit User' : 'Create User';

  return (
    <AdminLayout>
      <div className={styles.container}>
        {/* Page Header */}
        <div className={styles.pageHeader}>
          <div className={styles.pageHeaderLeft}>
            <button className={styles.backButton} onClick={() => route('/admin/users')}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M10 12L6 8l4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
              Back
            </button>
            <h1 className={styles.pageTitle}>{pageTitle}</h1>
          </div>
          <div className={styles.pageHeaderActions}>
            <button
              type="button"
              className={styles.cancelButton}
              onClick={() => route('/admin/users')}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="user-form"
              className={styles.submitButton}
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save User'}
            </button>
          </div>
        </div>

        {saveError && (
          <div className={styles.formBanner}>{saveError}</div>
        )}

        <form id="user-form" onSubmit={handleSubmit} noValidate>
          <div className={styles.formLayout}>
            {/* Left column */}
            <div className={styles.formColumn}>
              {/* Personal Information */}
              <div className={styles.formCard}>
                <div className={styles.section}>
                  <h2 className={styles.sectionTitle}>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" class={styles.sectionIcon}>
                      <circle cx="8" cy="5" r="3" stroke="currentColor" stroke-width="1.5" />
                      <path d="M2 14c0-3.314 2.686-6 6-6s6 2.686 6 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
                    </svg>
                    Personal Information
                  </h2>

                  <div className={styles.formField}>
                    <label className={styles.label} htmlFor="name">Full Name</label>
                    <input
                      id="name"
                      type="text"
                      className={`${styles.input}${errors.name ? ` ${styles.inputError}` : ''}`}
                      placeholder="Enter full name"
                      value={formData.name}
                      onInput={(e) =>
                        setFormData(prev => ({ ...prev, name: (e.target as HTMLInputElement).value }))
                      }
                    />
                    {errors.name && <span className={styles.errorMessage}>{errors.name}</span>}
                  </div>

                  <div className={styles.formRow}>
                    <div className={styles.formField}>
                      <label className={styles.label} htmlFor="email">Email Address</label>
                      <input
                        id="email"
                        type="email"
                        className={`${styles.input}${errors.email ? ` ${styles.inputError}` : ''}`}
                        placeholder="user@example.com"
                        value={formData.email}
                        onInput={(e) =>
                          setFormData(prev => ({ ...prev, email: (e.target as HTMLInputElement).value }))
                        }
                      />
                      {errors.email && <span className={styles.errorMessage}>{errors.email}</span>}
                    </div>

                    {!isEdit && (
                      <div className={styles.formField}>
                        <label className={styles.label} htmlFor="password">Password</label>
                        <div className={styles.passwordWrapper}>
                          <input
                            id="password"
                            type={showPassword ? 'text' : 'password'}
                            className={`${styles.input}${errors.password ? ` ${styles.inputError}` : ''}`}
                            placeholder="Min. 8 characters"
                            value={formData.password}
                            onInput={(e) =>
                              setFormData(prev => ({
                                ...prev,
                                password: (e.target as HTMLInputElement).value,
                              }))
                            }
                          />
                          <button
                            type="button"
                            className={styles.eyeButton}
                            onClick={() => setShowPassword(p => !p)}
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                          >
                            {showPassword ? (
                              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                <path d="M2 2l12 12M6.5 6.6A2 2 0 0 0 9.4 9.5M4.3 4.4C2.9 5.4 1.8 6.6 1 8c1.5 2.8 4.1 4.5 7 4.5 1.1 0 2.1-.3 3-.7M6.5 3.6c.5-.1 1-.1 1.5-.1 2.9 0 5.5 1.7 7 4.5-.6 1.1-1.4 2-2.3 2.7" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" />
                              </svg>
                            ) : (
                              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                <path d="M8 3.5C4.1 3.5 1 8 1 8s3.1 4.5 7 4.5S15 8 15 8s-3.1-4.5-7-4.5z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" />
                                <circle cx="8" cy="8" r="2" stroke="currentColor" stroke-width="1.4" />
                              </svg>
                            )}
                          </button>
                        </div>
                        {errors.password && (
                          <span className={styles.errorMessage}>{errors.password}</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Assignment */}
              <div className={styles.formCard}>
                <div className={styles.section}>
                  <h2 className={styles.sectionTitle}>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" class={styles.sectionIcon}>
                      <rect x="1" y="3" width="14" height="10" rx="2" stroke="currentColor" stroke-width="1.5" />
                      <path d="M5 7h6M5 10h4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
                    </svg>
                    Assignment
                  </h2>

                  <div className={styles.formField}>
                    <label className={styles.label} htmlFor="customer">Customer</label>
                    <select
                      id="customer"
                      className={`${styles.select}${errors.customerId ? ` ${styles.inputError}` : ''}`}
                      value={formData.customerId}
                      onChange={(e) =>
                        setFormData(prev => ({
                          ...prev,
                          customerId: (e.target as HTMLSelectElement).value,
                        }))
                      }
                    >
                      <option value="">Select a customer...</option>
                      {customers.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                    {errors.customerId && (
                      <span className={styles.errorMessage}>{errors.customerId}</span>
                    )}
                  </div>

                  <div className={styles.formField}>
                    <label className={styles.label}>Roles</label>
                    <RoleMultiSelect
                      roles={roles}
                      selected={formData.roleIds}
                      onChange={(ids) => setFormData(prev => ({ ...prev, roleIds: ids }))}
                      error={errors.roleIds}
                      placeholder="Select roles..."
                    />
                    {errors.roleIds && (
                      <span className={styles.errorMessage}>{errors.roleIds}</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Right sidebar */}
            <div className={styles.sidebarColumn}>
              {/* Status card */}
              <div className={styles.statusCard}>
                <h2 className={styles.sectionTitle}>Status</h2>
                <div className={styles.toggleRow}>
                  <div>
                    <div className={styles.label}>Active</div>
                    <div className={styles.helperText}>Enable user access to the system</div>
                  </div>
                  <label className={styles.toggleLabel}>
                    <input
                      type="checkbox"
                      className={styles.toggleInput}
                      checked={formData.isActive}
                      onChange={(e) =>
                        setFormData(prev => ({
                          ...prev,
                          isActive: (e.target as HTMLInputElement).checked,
                        }))
                      }
                    />
                    <span className={styles.toggleTrack} />
                  </label>
                </div>
              </div>

              {/* Decorative account card */}
              <div className={styles.infoCard}>
                <div className={styles.infoCardAvatar}>
                  <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                    <circle cx="16" cy="12" r="6" fill="rgba(255,255,255,0.3)" />
                    <path d="M4 28c0-6.627 5.373-12 12-12s12 5.373 12 12" fill="rgba(255,255,255,0.2)" />
                  </svg>
                </div>
                <div className={styles.infoCardTitle}>
                  {isEdit ? 'Edit User Account' : 'New User Account'}
                </div>
                <div className={styles.infoCardSubtitle}>
                  {isEdit
                    ? 'Update user information and roles below'
                    : 'Fill in the details to create a new user'}
                </div>
                <div className={styles.infoCardMeta}>
                  <div className={styles.infoCardMetaItem}>
                    <span className={styles.infoCardMetaLabel}>ACCOUNT TIER</span>
                    <span className={styles.infoCardMetaValue}>Standard</span>
                  </div>
                  <div className={styles.infoCardMetaDivider} />
                  <div className={styles.infoCardMetaItem}>
                    <span className={styles.infoCardMetaLabel}>VERIFICATION</span>
                    <span className={styles.infoCardMetaValue}>Email</span>
                  </div>
                </div>
              </div>

              {/* Password note (create only) */}
              {!isEdit && (
                <div className={styles.noteCard}>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" class={styles.noteIcon}>
                    <circle cx="8" cy="8" r="7" stroke="currentColor" stroke-width="1.4" />
                    <path d="M8 7v4M8 5h.01" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
                  </svg>
                  <p className={styles.noteText}>
                    Password must contain at least 8 characters. The user can change it after first login.
                  </p>
                </div>
              )}

              {/* Security card (edit only) */}
              {isEdit && (
                <div className={styles.securityCard}>
                  <h2 className={styles.sectionTitle}>Security</h2>
                  <p className={styles.noteText}>
                    Password can only be changed via the password reset flow.
                  </p>
                  <button
                    type="button"
                    className={styles.resetLinkButton}
                    onClick={handleSendResetLink}
                    disabled={resetLinkSending}
                  >
                    {resetLinkSending ? 'Sending...' : 'Send Password Reset Link'}
                  </button>
                  {resetLinkStatus && (
                    <span className={styles.resetLinkStatus}>{resetLinkStatus}</span>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Bottom actions */}
          <div className={styles.formActions}>
            <button
              type="button"
              className={styles.cancelButton}
              onClick={() => route('/admin/users')}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={styles.submitButton}
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save User'}
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
