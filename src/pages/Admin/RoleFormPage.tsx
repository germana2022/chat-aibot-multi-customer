import type { JSX } from 'preact';
import { useState, useEffect, useRef } from 'preact/hooks';
import { route } from 'preact-router';
import { AdminLayout } from '../../components/AdminLayout';
import { RoleService } from '../../services/roleService';
import type { Permission } from '../../types/role.types';
import styles from './RoleFormPage.module.css';

interface RoleFormPageProps {
  path?: string;
  id?: string;
}

interface FormState {
  name: string;
  description: string;
  permissions: Permission[];
}

interface FormErrors {
  name?: string;
  permissions?: string;
}

const AVAILABLE_PERMISSIONS: Permission[] = [
  'read',
  'write',
  'delete',
  'manage_users',
  'manage_customers',
  'manage_conversations',
  'view_analytics',
  'configure_system',
];

export function RoleFormPage({ id }: RoleFormPageProps): JSX.Element {
  const isEdit = Boolean(id);

  const [formState, setFormState] = useState<FormState>({
    name: '',
    description: '',
    permissions: [],
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [existingLevel, setExistingLevel] = useState<number | null>(null);
  const [allRolesCount, setAllRolesCount] = useState(0);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Load existing role counts (needed for level on create)
  useEffect(() => {
    RoleService.getAllRoles().then(roles => {
      setAllRolesCount(roles.length);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!isEdit || !id) return;

    const loadRole = async () => {
      try {
        setLoading(true);
        setLoadError(null);
        const role = await RoleService.getRole(id);
        if (!role) {
          setLoadError('Role not found.');
          return;
        }
        setFormState({
          name: role.name,
          description: role.description ?? '',
          permissions: role.permissions,
        });
        setExistingLevel(role.level);
      } catch (err: any) {
        setLoadError(err?.message || 'Failed to load role.');
      } finally {
        setLoading(false);
      }
    };

    loadRole();
  }, [id, isEdit]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const validate = (): boolean => {
    const newErrors: FormErrors = {};
    if (!formState.name.trim() || formState.name.trim().length < 2) {
      newErrors.name = 'Role name must be at least 2 characters.';
    }
    if (formState.permissions.length === 0) {
      newErrors.permissions = 'At least one permission is required.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    setSaveError(null);

    try {
      if (isEdit && id) {
        await RoleService.updateRole(id, {
          name: formState.name.trim(),
          description: formState.description.trim() || undefined,
          permissions: formState.permissions,
        });
      } else {
        await RoleService.createRole({
          name: formState.name.trim(),
          description: formState.description.trim() || undefined,
          permissions: formState.permissions,
          level: allRolesCount + 1,
        });
      }
      route('/admin/roles');
    } catch (err: any) {
      setSaveError(err?.message || 'Failed to save role. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const removePermission = (permission: Permission) => {
    setFormState(prev => ({
      ...prev,
      permissions: prev.permissions.filter(p => p !== permission),
    }));
  };

  const togglePermission = (permission: Permission) => {
    setFormState(prev => ({
      ...prev,
      permissions: prev.permissions.includes(permission)
        ? prev.permissions.filter(p => p !== permission)
        : [...prev.permissions, permission],
    }));
  };

  const unselectedPermissions = AVAILABLE_PERMISSIONS.filter(
    p => !formState.permissions.includes(p)
  );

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
                className={styles.cancelButton}
                onClick={() => route('/admin/roles')}
                style={{ marginTop: '12px' }}
              >
                ← Back to Roles
              </button>
            </div>
          </div>
        </div>
      </AdminLayout>
    );
  }

  const pageTitle = isEdit ? 'Edit Role' : 'New Role';
  const breadcrumb = isEdit ? 'Roles > Edit Role' : 'Roles > New Role';

  return (
    <AdminLayout>
      <div className={styles.container}>
        {/* Page Header */}
        <div className={styles.pageHeader}>
          <div className={styles.pageHeaderLeft}>
            <div className={styles.breadcrumb}>{breadcrumb}</div>
            <h1 className={styles.pageTitle}>{pageTitle}</h1>
          </div>
        </div>

        {saveError && (
          <div className={styles.formBanner}>{saveError}</div>
        )}

        <form id="role-form" onSubmit={handleSubmit} noValidate>
          {/* Role Identity Card */}
          <div className={styles.formCard}>
            <div className={styles.cardBody}>
              <div className={styles.cardLeft}>
                <h2 className={styles.cardTitle}>Role Identity</h2>
                <p className={styles.cardDescription}>
                  General information about this administrative group.
                </p>
              </div>
              <div className={styles.cardRight}>
                <div className={styles.formField}>
                  <label className={styles.label} htmlFor="role-name">ROLE NAME</label>
                  <input
                    id="role-name"
                    type="text"
                    className={`${styles.input}${errors.name ? ` ${styles.inputError}` : ''}`}
                    placeholder="e.g. Content Moderator"
                    value={formState.name}
                    onInput={(e) =>
                      setFormState(prev => ({ ...prev, name: (e.target as HTMLInputElement).value }))
                    }
                  />
                  {errors.name && <span className={styles.errorMessage}>{errors.name}</span>}
                </div>

                <div className={styles.formField}>
                  <label className={styles.label} htmlFor="role-description">DESCRIPTION</label>
                  <textarea
                    id="role-description"
                    className={styles.textarea}
                    placeholder="Describe what this role is authorized to do..."
                    rows={3}
                    value={formState.description}
                    onInput={(e) =>
                      setFormState(prev => ({ ...prev, description: (e.target as HTMLTextAreaElement).value }))
                    }
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Permissions Card */}
          <div className={styles.formCard}>
            <div className={styles.cardBody}>
              <div className={styles.cardLeft}>
                <h2 className={styles.cardTitle}>Permissions</h2>
                <p className={styles.cardDescription}>
                  Select the specific actions this role is authorized to perform.
                </p>
              </div>
              <div className={styles.cardRight}>
                <div className={styles.formField}>
                  <label className={styles.label}>ASSIGNED RIGHTS</label>

                  <div className={styles.permissionsArea}>
                    {/* Selected permission chips */}
                    <div className={styles.selectedChips}>
                      {formState.permissions.map(p => (
                        <span key={p} className={styles.permissionChipSelected}>
                          {p}
                          <button
                            type="button"
                            className={styles.chipRemove}
                            onClick={() => removePermission(p)}
                            aria-label={`Remove ${p}`}
                          >
                            ×
                          </button>
                        </span>
                      ))}

                      {/* Dropdown trigger */}
                      <div className={styles.dropdownWrapper} ref={dropdownRef}>
                        <button
                          type="button"
                          className={styles.addPermissionButton}
                          onClick={() => setDropdownOpen(v => !v)}
                        >
                          Add permission...
                          <svg
                            width="12"
                            height="12"
                            viewBox="0 0 12 12"
                            fill="none"
                            aria-hidden="true"
                            class={styles.dropdownArrow}
                          >
                            <path
                              d="M2 4l4 4 4-4"
                              stroke="currentColor"
                              stroke-width="1.5"
                              stroke-linecap="round"
                              stroke-linejoin="round"
                            />
                          </svg>
                        </button>

                        {dropdownOpen && (
                          <div className={styles.dropdown}>
                            {AVAILABLE_PERMISSIONS.map(p => {
                              const selected = formState.permissions.includes(p);
                              return (
                                <label key={p} className={styles.dropdownItem}>
                                  <span className={styles.dropdownItemLabel}>{p}</span>
                                  <input
                                    type="checkbox"
                                    className={styles.dropdownCheckbox}
                                    checked={selected}
                                    onChange={() => togglePermission(p)}
                                  />
                                </label>
                              );
                            })}
                            {AVAILABLE_PERMISSIONS.length === 0 && (
                              <div className={styles.dropdownEmpty}>All permissions selected</div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {errors.permissions && (
                    <span className={styles.errorMessage}>{errors.permissions}</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className={styles.formActions}>
            <button
              type="button"
              className={styles.cancelButton}
              onClick={() => route('/admin/roles')}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={styles.submitButton}
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save Role'}
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
