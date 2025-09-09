// Custom hook for authentication utilities
import { useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext';
import { AuthState } from '../lib/auth.js';

/**
 * Custom hook that provides authentication utilities
 * Combines AuthContext with AuthState utilities
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  const { user, loading, login, logout } = context;

  return {
    // From AuthContext
    user,
    loading,
    login,
    logout,
    
    // From AuthState utilities
    isAuthenticated: AuthState.isAuthenticated,
    isAdmin: AuthState.isAdmin,
    isSalesPerson: AuthState.isSalesPerson,
    hasRole: AuthState.hasRole,
    getCurrentUser: AuthState.getCurrentUser,
    
    // Token utilities (for advanced use cases)
    getToken: () => AuthState.getAuthData().token,
    clearAuthData: AuthState.clearAuthData,
    
    // Convenience methods
    canAccess: (requiredRole) => {
      if (!user) return false;
      if (requiredRole === 'any') return true;
      return AuthState.hasRole(requiredRole);
    },
    
    isCurrentUser: (userId) => {
      return user && user.user_id === userId;
    }
  };
};

export default useAuth;