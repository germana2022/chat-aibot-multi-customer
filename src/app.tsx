import type { JSX } from 'preact';
import { useEffect } from 'preact/hooks';
import Router, { route } from 'preact-router';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LoginPage } from './pages/Login/LoginPage';
import { ChatPage } from './pages/Chat/ChatPage';
import { UserManagementPage } from './pages/Admin/UserManagementPage';
import { DesignTokensTest } from './pages/DesignTokensTest';
import './app.css';

// Protected Route Component
function ProtectedRoute({ component: Component, ...rest }: { component: () => JSX.Element, path: string }): JSX.Element {
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      // Redirect to login if not authenticated
      route('/', true);
    }
  }, [isAuthenticated, isLoading]);

  // Show loading while checking auth
  if (isLoading) {
    return (
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        height: '100vh',
        fontSize: '18px',
        color: '#666'
      }}>
        Loading...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <div />;
  }

  return <Component {...rest} />;
}

export function App(): JSX.Element {
  return (
    <AuthProvider>
      <Router>
        <LoginPage path="/" />
        <ProtectedRoute path="/chat" component={ChatPage} />
        <ProtectedRoute path="/admin/users" component={UserManagementPage} />
        <DesignTokensTest path="/design-test" />
      </Router>
    </AuthProvider>
  );
}
