import type { ComponentType, JSX } from 'preact';
import { useEffect } from 'preact/hooks';
import Router, { route } from 'preact-router';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LoginPage } from './pages/Login/LoginPage';
import { ChatPage } from './pages/Chat/ChatPage';
import { UserManagementPage } from './pages/Admin/UserManagementPage';
import { UserFormPage } from './pages/Admin/UserFormPage';
import { CustomerManagementPage } from './pages/Admin/CustomerManagementPage';
import { CustomerFormPage } from './pages/Admin/CustomerFormPage';
import { RoleManagementPage } from './pages/Admin/RoleManagementPage';
import { RoleFormPage } from './pages/Admin/RoleFormPage';
import { ForbiddenPage } from './pages/Forbidden/ForbiddenPage';
import { DesignTokensTest } from './pages/DesignTokensTest';
import { ForgotPasswordPage } from './pages/ForgotPassword/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/ResetPassword/ResetPasswordPage';
import type { RoleName } from './types/role.types';
import { hasAnyRole } from './utils/authorization';
import './app.css';

interface ProtectedRouteProps {
  component: ComponentType<any>;
  allowedRoles?: RoleName[];
  path?: string;
  [key: string]: any;
}

function ProtectedRoute({ component: Component, allowedRoles, ...rest }: ProtectedRouteProps): JSX.Element {
  const { isAuthenticated, isLoading, userSession } = useAuth();

  const roleAllowed = !allowedRoles || (userSession != null && hasAnyRole(userSession, allowedRoles));

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) {
      route('/', true);
    } else if (!roleAllowed) {
      route('/403', true);
    }
  }, [isAuthenticated, isLoading, roleAllowed]);

  // Prevent any flash of private content while resolving auth/role state
  if (isLoading || !isAuthenticated || !roleAllowed) return <div />;

  return <Component {...rest} />;
}

export function App(): JSX.Element {
  return (
    <AuthProvider>
      <Router>
        <LoginPage path="/" />
        <ForgotPasswordPage path="/forgot-password" />
        <ResetPasswordPage path="/reset-password" />
        <ProtectedRoute path="/chat" component={ChatPage} allowedRoles={['Admin', 'Manager', 'Supervisor', 'Common User']} />
        <ProtectedRoute path="/admin/users" component={UserManagementPage} allowedRoles={['Admin']} />
        <ProtectedRoute path="/admin/users/create" component={UserFormPage} allowedRoles={['Admin']} />
        <ProtectedRoute path="/admin/users/edit/:id" component={UserFormPage} allowedRoles={['Admin']} />
        <ProtectedRoute path="/admin/customers" component={CustomerManagementPage} allowedRoles={['Admin']} />
        <ProtectedRoute path="/admin/customers/create" component={CustomerFormPage} allowedRoles={['Admin']} />
        <ProtectedRoute path="/admin/customers/edit/:id" component={CustomerFormPage} allowedRoles={['Admin']} />
        <ProtectedRoute path="/admin/roles" component={RoleManagementPage} allowedRoles={['Admin']} />
        <ProtectedRoute path="/admin/roles/create" component={RoleFormPage} allowedRoles={['Admin']} />
        <ProtectedRoute path="/admin/roles/edit/:id" component={RoleFormPage} allowedRoles={['Admin']} />
        <ForbiddenPage path="/403" />
        <DesignTokensTest path="/design-test" />
      </Router>
    </AuthProvider>
  );
}
