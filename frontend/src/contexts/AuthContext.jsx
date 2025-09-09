import { createContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { AuthState } from '../lib/auth.js';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        // Check if we have a valid token stored
        if (AuthState.isAuthenticated()) {
          // Try to get user data from storage first
          const storedUser = AuthState.getCurrentUser();
          if (storedUser) {
            setUser(storedUser);
            setLoading(false);
            return;
          }

          // If no stored user data, try to extract from token
          const { token } = AuthState.getAuthData();
          if (token) {
            const { TokenValidator } = await import('../lib/auth.js');
            const userFromToken = TokenValidator.getUserInfo(token);
            if (userFromToken) {
              // Store user data for future use
              AuthState.setAuthData(token, userFromToken);
              setUser(userFromToken);
              setLoading(false);
              return;
            }
          }

          // If we can't get user data, clear auth state
          AuthState.clearAuthData();
          setUser(null);
        } else {
          // No valid token, clear any stale data
          AuthState.clearAuthData();
          setUser(null);
        }
      } catch (error) {
        console.error('Failed to initialize auth', error);
        // Clear auth data on error
        AuthState.clearAuthData();
        setUser(null);

        if (error.response && error.response.status === 401) {
          navigate('/auth');
        }
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, [navigate]);

  const login = async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password });

      // Backend returns: { success: true, data: { token, user } }
      if (!response.data.success) {
        throw new Error(response.data.error?.message || 'Login failed');
      }

      const { token, user } = response.data.data;

      // Store authentication data using our utilities
      AuthState.setAuthData(token, user);
      setUser(user);

      // Navigate based on user role
      if (user.role === 'SuperAdmin') {
        navigate('/admin/dashboard');
      } else if (user.role === 'MedicalAdvisor') {
        navigate('/ma/dashboard');
      } else if (user.role === 'ZonalBusinessManager') {
        navigate('/zbm/dashboard');
      } else if (user.role === 'SalesPerson') {
        navigate('/salesperson');
      } else {
        navigate('/dashboard');
      }

      return { success: true, user };
    } catch (error) {
      console.error('Login failed', error);
      // Clear any partial auth data on login failure
      AuthState.clearAuthData();

      // Extract error message from backend response
      const errorMessage = error.response?.data?.error?.message ||
        error.response?.data?.message ||
        error.message ||
        'Login failed';

      throw new Error(errorMessage);
    }
  };

  const logout = async () => {
    // For JWT tokens, we don't need to call the server for logout
    // Just clear the client-side auth data and redirect
    AuthState.clearAuthData();
    setUser(null);
    navigate('/auth', { replace: true });
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
