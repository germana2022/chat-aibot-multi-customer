import type { JSX } from 'preact';
import { useState, useEffect } from 'preact/hooks';
import { route } from 'preact-router';
import { AdminLayout } from '../../components/AdminLayout';
import { CustomerService } from '../../services/customerService';
import styles from './CustomerFormPage.module.css';

interface CustomerFormPageProps {
  path?: string;
  id?: string;
}

interface FormState {
  name: string;
  isActive: boolean;
  maxUsers: number;
  features: string[];
}

interface FormErrors {
  name?: string;
}

const AVAILABLE_FEATURES = [
  { id: 'chat', label: 'chat' },
  { id: 'analytics', label: 'analytics' },
  { id: 'advanced_ai', label: 'advanced_ai' },
];

const MAX_USERS_LIMIT = 1000;

export function CustomerFormPage({ id }: CustomerFormPageProps): JSX.Element {
  const isEdit = Boolean(id);

  const [formState, setFormState] = useState<FormState>({
    name: '',
    isActive: true,
    maxUsers: 0,
    features: [],
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (!isEdit || !id) return;

    const loadCustomer = async () => {
      try {
        setLoading(true);
        setLoadError(null);
        const customer = await CustomerService.getCustomer(id);
        if (!customer) {
          setLoadError('Customer not found.');
          return;
        }
        setFormState({
          name: customer.name,
          isActive: customer.isActive,
          maxUsers: customer.settings?.maxUsers ?? 0,
          features: customer.settings?.features ?? [],
        });
      } catch (err: any) {
        setLoadError(err?.message || 'Failed to load customer.');
      } finally {
        setLoading(false);
      }
    };

    loadCustomer();
  }, [id, isEdit]);

  const validate = (): boolean => {
    const newErrors: FormErrors = {};
    if (!formState.name.trim() || formState.name.trim().length < 2) {
      newErrors.name = 'Company name must be at least 2 characters.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    setSaveError(null);

    const maxUsersValue = formState.maxUsers >= MAX_USERS_LIMIT ? undefined : formState.maxUsers || undefined;

    try {
      if (isEdit && id) {
        await CustomerService.updateCustomer(id, {
          name: formState.name,
          isActive: formState.isActive,
          settings: { maxUsers: maxUsersValue, features: formState.features },
        });
      } else {
        await CustomerService.createCustomer({
          name: formState.name,
          isActive: formState.isActive,
          settings: { maxUsers: maxUsersValue, features: formState.features },
        });
      }
      route('/admin/customers');
    } catch (err: any) {
      setSaveError(err?.message || 'Failed to save customer. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const toggleFeature = (featureId: string) => {
    setFormState(prev => ({
      ...prev,
      features: prev.features.includes(featureId)
        ? prev.features.filter(f => f !== featureId)
        : [...prev.features, featureId],
    }));
  };

  const isUnlimited = formState.maxUsers >= MAX_USERS_LIMIT;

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
                onClick={() => route('/admin/customers')}
                style={{ marginTop: '12px' }}
              >
                ← Back to Customers
              </button>
            </div>
          </div>
        </div>
      </AdminLayout>
    );
  }

  const pageTitle = isEdit ? 'Edit Customer Configuration' : 'New Customer Configuration';
  const breadcrumb = isEdit ? `Customers > Edit Customer` : 'Customers > New Customer';

  return (
    <AdminLayout>
      <div className={styles.container}>
        {/* Page Header */}
        <div className={styles.pageHeader}>
          <div className={styles.pageHeaderLeft}>
            <div className={styles.breadcrumb}>{breadcrumb}</div>
            <h1 className={styles.pageTitle}>{pageTitle}</h1>
          </div>
          <div className={styles.pageHeaderActions}>
            <button
              type="button"
              className={styles.cancelButton}
              onClick={() => route('/admin/customers')}
            >
              Discard
            </button>
            <button
              type="submit"
              form="customer-form"
              className={styles.submitButton}
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save Customer'}
            </button>
          </div>
        </div>

        {saveError && (
          <div className={styles.formBanner}>{saveError}</div>
        )}

        <form id="customer-form" onSubmit={handleSubmit} noValidate>
          <div className={styles.formLayout}>
            {/* Left column */}
            <div className={styles.formColumn}>
              {/* General Information Card */}
              <div className={styles.formCard}>
                <div className={styles.section}>
                  <h2 className={styles.sectionTitle}>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" class={styles.sectionIcon}>
                      <circle cx="8" cy="8" r="7" stroke="currentColor" stroke-width="1.5" />
                      <path d="M8 7v4M8 5h.01" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
                    </svg>
                    General Information
                  </h2>

                  <div className={styles.formField}>
                    <label className={styles.label} htmlFor="company-name">Company Name</label>
                    <input
                      id="company-name"
                      type="text"
                      className={`${styles.input}${errors.name ? ` ${styles.inputError}` : ''}`}
                      placeholder="Enter company name"
                      value={formState.name}
                      onInput={(e) =>
                        setFormState(prev => ({ ...prev, name: (e.target as HTMLInputElement).value }))
                      }
                    />
                    {errors.name && <span className={styles.errorMessage}>{errors.name}</span>}
                  </div>

                  <div className={styles.toggleRow}>
                    <div>
                      <div className={styles.label}>Is Active</div>
                      <div className={styles.helperText}>Enable customer access to the system</div>
                    </div>
                    <label className={styles.toggleLabel}>
                      <input
                        type="checkbox"
                        className={styles.toggleInput}
                        checked={formState.isActive}
                        onChange={(e) =>
                          setFormState(prev => ({
                            ...prev,
                            isActive: (e.target as HTMLInputElement).checked,
                          }))
                        }
                      />
                      <span className={styles.toggleTrack} />
                    </label>
                  </div>
                </div>
              </div>

              {/* Decorative Onboarding Card */}
              <div className={styles.onboardingCard}>
                <div className={styles.onboardingHeader}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    <path d="M10 2l2.4 4.8 5.3.8-3.85 3.75.91 5.3L10 14.25 5.2 16.63l.91-5.3L2.27 7.6l5.3-.8L10 2z" fill="rgba(255,255,255,0.9)" />
                  </svg>
                  <span className={styles.onboardingTitle}>Standard Onboarding</span>
                </div>
                <p className={styles.onboardingSubtitle}>Enterprise readiness built-in</p>
                <div className={styles.onboardingFeature}>
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                    <path d="M7 1l1.6 3.2 3.5.5-2.55 2.5.6 3.5L7 9.5l-3.15 1.7.6-3.5L1.9 5.2l3.5-.5L7 1z" fill="rgba(255,255,255,0.8)" />
                  </svg>
                  AI Auto Discovery
                </div>
              </div>
            </div>

            {/* Right column */}
            <div className={styles.formColumn}>
              {/* Configuration Details Card */}
              <div className={styles.formCard}>
                <div className={styles.section}>
                  <h2 className={styles.sectionTitle}>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" class={styles.sectionIcon}>
                      <path d="M2 4h12M2 8h12M2 12h8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
                    </svg>
                    Configuration Details
                  </h2>

                  {/* Max Users Slider */}
                  <div className={styles.formField}>
                    <div className={styles.sliderHeader}>
                      <label className={styles.label} htmlFor="max-users">Max Users</label>
                      <span className={styles.sliderValue}>
                        {isUnlimited ? 'Scale: Unlimited' : `${formState.maxUsers} Users`}
                      </span>
                    </div>
                    <input
                      id="max-users"
                      type="range"
                      className={styles.slider}
                      min={0}
                      max={MAX_USERS_LIMIT}
                      step={50}
                      value={formState.maxUsers}
                      onInput={(e) =>
                        setFormState(prev => ({
                          ...prev,
                          maxUsers: Number((e.target as HTMLInputElement).value),
                        }))
                      }
                    />
                    <div className={styles.sliderTicks}>
                      <span>0</span>
                      <span>250</span>
                      <span>500</span>
                      <span>750</span>
                      <span>1000+</span>
                    </div>
                  </div>

                  {/* Features Checklist */}
                  <div className={styles.formField}>
                    <label className={styles.label}>Features Checklist</label>
                    <div className={styles.featuresGrid}>
                      {AVAILABLE_FEATURES.map(feature => {
                        const selected = formState.features.includes(feature.id);
                        return (
                          <button
                            key={feature.id}
                            type="button"
                            className={selected ? styles.featureChipSelected : styles.featureChip}
                            onClick={() => toggleFeature(feature.id)}
                          >
                            {selected && (
                              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                                <path d="M2 6l3 3 5-5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
                              </svg>
                            )}
                            {feature.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Info note */}
                  <div className={styles.noteCard}>
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true" class={styles.noteIcon}>
                      <circle cx="7" cy="7" r="6" stroke="currentColor" stroke-width="1.3" />
                      <path d="M7 6.5v3M7 4.5h.01" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" />
                    </svg>
                    <p className={styles.noteText}>
                      Changes to features may take effect on next user login.
                    </p>
                  </div>
                </div>
              </div>

              {/* Static info cards row */}
              <div className={styles.infoCardRow}>
                <div className={styles.infoMiniCard}>
                  <div className={styles.infoMiniLabel}>STORAGE QUOTA</div>
                  <div className={styles.infoMiniValue}>500 GB</div>
                  <div className={styles.infoMiniSub}>Tier 2 Enterprise</div>
                </div>
                <div className={styles.infoMiniCard}>
                  <div className={styles.infoMiniLabel}>SUPPORT TIER</div>
                  <div className={styles.infoMiniValue}>24/7 Gold</div>
                  <div className={styles.infoMiniSub}>Priority SLA</div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom actions */}
          <div className={styles.formActions}>
            <button
              type="button"
              className={styles.cancelButton}
              onClick={() => route('/admin/customers')}
            >
              Discard
            </button>
            <button
              type="submit"
              className={styles.submitButton}
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save Customer'}
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
