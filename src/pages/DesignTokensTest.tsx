import type { JSX } from 'preact';
import { useState } from 'preact/hooks';
import { Avatar } from '../components/Avatar';
import { RoleBadge } from '../components/RoleBadge';
import { StatusIndicator } from '../components/StatusIndicator';
import { Button } from '../components/Button';
import styles from './DesignTokensTest.module.css';

/**
 * Design Tokens Test Page
 * 
 * Quick visual test of admin design tokens and components.
 * Remove this component once admin UI is complete.
 */
export function DesignTokensTest(): JSX.Element {
  const [loading, setLoading] = useState(false);

  const handleLoadingTest = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 2000);
  };

  return (
    <div className="admin-container" style={{ padding: '2rem' }}>
      <h1 className="admin-heading-1" style={{ marginBottom: '2rem' }}>
        Admin Design System Test
      </h1>

      {/* Colors Section */}
      <section style={{ marginBottom: '3rem' }}>
        <h2 className="admin-heading-2" style={{ marginBottom: '1rem' }}>
          Colors
        </h2>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
          <div className={styles.colorSwatch}>
            <div style={{ backgroundColor: 'var(--admin-primary)', height: '80px', borderRadius: 'var(--admin-radius-lg)' }}></div>
            <span className="admin-body-sm">Primary</span>
          </div>
          
          <div className={styles.colorSwatch}>
            <div style={{ backgroundColor: 'var(--admin-role-admin)', height: '80px', borderRadius: 'var(--admin-radius-lg)' }}></div>
            <span className="admin-body-sm">Admin Role</span>
          </div>
          
          <div className={styles.colorSwatch}>
            <div style={{ backgroundColor: 'var(--admin-role-manager)', height: '80px', borderRadius: 'var(--admin-radius-lg)' }}></div>
            <span className="admin-body-sm">Manager Role</span>
          </div>
          
          <div className={styles.colorSwatch}>
            <div style={{ backgroundColor: 'var(--admin-status-active)', height: '80px', borderRadius: 'var(--admin-radius-lg)' }}></div>
            <span className="admin-body-sm">Active Status</span>
          </div>
          
          <div className={styles.colorSwatch}>
            <div style={{ backgroundColor: 'var(--admin-status-suspended)', height: '80px', borderRadius: 'var(--admin-radius-lg)' }}></div>
            <span className="admin-body-sm">Suspended</span>
          </div>
        </div>
      </section>

      {/* Typography Section */}
      <section style={{ marginBottom: '3rem' }}>
        <h2 className="admin-heading-2" style={{ marginBottom: '1rem' }}>
          Typography
        </h2>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h1 className="admin-heading-1">Heading 1 - 30px Bold</h1>
          <h2 className="admin-heading-2">Heading 2 - 24px Semibold</h2>
          <h3 className="admin-heading-3">Heading 3 - 20px Semibold</h3>
          <p className="admin-body">Body text - 16px Normal</p>
          <p className="admin-body-sm">Body small - 14px Normal</p>
          <p className="admin-caption">Caption text - 12px Normal</p>
        </div>
      </section>

      {/* Role Badges Section */}
      <section style={{ marginBottom: '3rem' }}>
        <h2 className="admin-heading-2" style={{ marginBottom: '1rem' }}>
          Role Badges
        </h2>
        
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <span className={styles.badgeAdmin}>ADMIN</span>
          <span className={styles.badgeManager}>MANAGER</span>
          <span className={styles.badgeEditor}>EDITOR</span>
          <span className={styles.badgeViewer}>VIEWER</span>
        </div>
      </section>

      {/* Status Indicators Section */}
      <section style={{ marginBottom: '3rem' }}>
        <h2 className="admin-heading-2" style={{ marginBottom: '1rem' }}>
          Status Indicators
        </h2>
        
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <span className={styles.statusActive}>
            <span className={styles.statusDot}></span>
            Active
          </span>
          <span className={styles.statusInactive}>
            <span className={styles.statusDot}></span>
            Inactive
          </span>
          <span className={styles.statusSuspended}>
            <span className={styles.statusDot}></span>
            Suspended
          </span>
        </div>
      </section>

      {/* Buttons Section */}
      <section style={{ marginBottom: '3rem' }}>
        <h2 className="admin-heading-2" style={{ marginBottom: '1rem' }}>
          Buttons
        </h2>
        
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <button className={styles.buttonPrimary}>Primary Button</button>
          <button className={styles.buttonSecondary}>Secondary Button</button>
          <button className={styles.buttonOutline}>Outline Button</button>
          <button className={styles.buttonDanger}>Danger Button</button>
        </div>
      </section>

      {/* Cards Section */}
      <section style={{ marginBottom: '3rem' }}>
        <h2 className="admin-heading-2" style={{ marginBottom: '1rem' }}>
          Card Component
        </h2>
        
        <div className="admin-card" style={{ padding: '1.5rem', maxWidth: '400px' }}>
          <h3 className="admin-heading-3" style={{ marginBottom: '0.5rem' }}>Card Title</h3>
          <p className="admin-body-sm">
            This is a card component using the admin design tokens.
            It has appropriate padding, borders, and shadows.
          </p>
        </div>
      </section>

      {/* Input Section */}
      <section style={{ marginBottom: '3rem' }}>
        <h2 className="admin-heading-2" style={{ marginBottom: '1rem' }}>
          Form Inputs
        </h2>
        
        <div style={{ maxWidth: '400px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <input 
            type="text" 
            className="admin-input" 
            placeholder="Enter your email..." 
          />
          
          <input 
            type="text" 
            className="admin-input" 
            placeholder="Search users..." 
          />
        </div>
      </section>

      {/* Avatar Component Section */}
      <section style={{ marginBottom: '3rem' }}>
        <h2 className="admin-heading-2" style={{ marginBottom: '1rem' }}>
          Avatar Component
        </h2>
        
        <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', alignItems: 'center' }}>
            <Avatar name="John Doe" size="sm" />
            <span className="admin-caption">Small</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', alignItems: 'center' }}>
            <Avatar name="Jane Smith" size="md" />
            <span className="admin-caption">Medium</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', alignItems: 'center' }}>
            <Avatar name="Alex Johnson" size="lg" />
            <span className="admin-caption">Large</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', alignItems: 'center' }}>
            <Avatar name="Sarah Wilson" size="xl" />
            <span className="admin-caption">Extra Large</span>
          </div>
        </div>

        <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <Avatar name="Primary User" color="primary" />
          <Avatar name="Secondary User" color="secondary" />
          <Avatar name="Success User" color="success" />
          <Avatar name="Warning User" color="warning" />
          <Avatar name="Error User" color="error" />
        </div>
      </section>

      {/* RoleBadge Component Section */}
      <section style={{ marginBottom: '3rem' }}>
        <h2 className="admin-heading-2" style={{ marginBottom: '1rem' }}>
          Role Badge Component
        </h2>
        
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
          <RoleBadge role="Admin" />
          <RoleBadge role="Manager" />
          <RoleBadge role="Supervisor" />
          <RoleBadge role="Common User" />
        </div>

        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <RoleBadge role="Admin" size="sm" />
          <RoleBadge role="Manager" size="sm" />
          <RoleBadge role="Supervisor" size="sm" />
          <RoleBadge role="Common User" size="sm" />
        </div>
      </section>

      {/* StatusIndicator Component Section */}
      <section style={{ marginBottom: '3rem' }}>
        <h2 className="admin-heading-2" style={{ marginBottom: '1rem' }}>
          Status Indicator Component
        </h2>
        
        <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
          <StatusIndicator status="active" />
          <StatusIndicator status="inactive" />
          <StatusIndicator status="suspended" />
        </div>

        <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
          <StatusIndicator status="active" size="sm" />
          <StatusIndicator status="inactive" showLabel={false} />
        </div>
      </section>

      {/* Button Component Section */}
      <section style={{ marginBottom: '3rem' }}>
        <h2 className="admin-heading-2" style={{ marginBottom: '1rem' }}>
          Button Component
        </h2>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div>
            <p className="admin-body-sm" style={{ marginBottom: '0.5rem', color: 'var(--admin-text-tertiary)' }}>
              Variants
            </p>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <Button variant="primary">Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="danger">Danger</Button>
              <Button variant="ghost">Ghost</Button>
            </div>
          </div>

          <div>
            <p className="admin-body-sm" style={{ marginBottom: '0.5rem', color: 'var(--admin-text-tertiary)' }}>
              Sizes
            </p>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <Button size="sm">Small Button</Button>
              <Button size="md">Medium Button</Button>
              <Button size="lg">Large Button</Button>
            </div>
          </div>

          <div>
            <p className="admin-body-sm" style={{ marginBottom: '0.5rem', color: 'var(--admin-text-tertiary)' }}>
              States
            </p>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <Button>Normal</Button>
              <Button disabled>Disabled</Button>
              <Button loading={loading} onClick={handleLoadingTest}>
                {loading ? 'Loading...' : 'Test Loading'}
              </Button>
            </div>
          </div>

          <div style={{ maxWidth: '300px' }}>
            <p className="admin-body-sm" style={{ marginBottom: '0.5rem', color: 'var(--admin-text-tertiary)' }}>
              Full Width
            </p>
            <Button fullWidth variant="primary">Full Width Button</Button>
          </div>
        </div>
      </section>
    </div>
  );
}
