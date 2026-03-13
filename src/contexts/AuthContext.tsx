/**
 * Authentication Context
 * 
 * Provides global authentication state and user session management.
 */

import { createContext } from 'preact';
import { useContext, useState, useEffect } from 'preact/hooks';
import type { JSX } from 'preact';
import { AuthService } from '../services/authService';
import type { UserSession } from '../types';

interface AuthContextValue {
  userSession: UserSession | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

interface AuthProviderProps {
  children: JSX.Element | JSX.Element[];
}

/**
 * Auth Provider Component
 */
export function AuthProvider({ children }: AuthProviderProps): JSX.Element {
  const [userSession, setUserSession] = useState<UserSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Listen to Firebase auth state changes
    const unsubscribe = AuthService.onAuthStateChange(async (firebaseUser) => {
      if (firebaseUser) {
        // User is signed in, load session
        try {
          const session = await AuthService.refreshSession();
          setUserSession(session);
        } catch (error) {
          console.error('Failed to load user session:', error);
          setUserSession(null);
        }
      } else {
        // User is signed out
        setUserSession(null);
      }
      setIsLoading(false);
    });

    // Cleanup subscription
    return () => unsubscribe();
  }, []);

  const logout = async () => {
    try {
      await AuthService.logout();
      setUserSession(null);
    } catch (error) {
      console.error('Logout failed:', error);
      throw error;
    }
  };

  const refreshSession = async () => {
    try {
      const session = await AuthService.refreshSession();
      setUserSession(session);
    } catch (error) {
      console.error('Failed to refresh session:', error);
      throw error;
    }
  };

  const value: AuthContextValue = {
    userSession,
    isLoading,
    isAuthenticated: userSession !== null,
    logout,
    refreshSession,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Hook to use auth context
 */
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
