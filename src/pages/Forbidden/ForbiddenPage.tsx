import type { JSX } from 'preact';
import { route } from 'preact-router';
import { useAuth } from '../../contexts/AuthContext';
import { getDefaultRoute } from '../../utils/authorization';
import styles from './ForbiddenPage.module.css';

export function ForbiddenPage(): JSX.Element {
  const { userSession, isAuthenticated } = useAuth();

  const handleGoBack = () => {
    if (!isAuthenticated || !userSession) {
      route('/', true);
    } else {
      route(getDefaultRoute(userSession), true);
    }
  };

  return (
    <div class={styles.container}>
      <div class={styles.card}>
        <div class={styles.errorCode}>403</div>
        <h1 class={styles.title}>Access Denied</h1>
        <p class={styles.message}>
          You don't have permission to view this page.
        </p>
        {userSession && (
          <p class={styles.roleInfo}>
            Your role: <strong>{userSession.roleNames.join(', ')}</strong>
          </p>
        )}
        <button class={styles.button} onClick={handleGoBack}>
          {isAuthenticated ? 'Go to my home page' : 'Go to login'}
        </button>
      </div>
    </div>
  );
}
