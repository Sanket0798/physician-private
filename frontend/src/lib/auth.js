// JWT Token Storage and Retrieval Utilities
// Provides secure token management with cookies and localStorage fallback

/**
 * Utility functions for JWT token management
 * Supports both cookies (preferred) and localStorage (fallback)
 */

// Token storage keys
const TOKEN_COOKIE_NAME = 'auth_token';
const TOKEN_STORAGE_KEY = 'auth_token';
const USER_STORAGE_KEY = 'auth_user';

/**
 * Cookie utility functions
 */
const CookieUtils = {
  /**
   * Set a cookie with specified name, value, and options
   * @param {string} name - Cookie name
   * @param {string} value - Cookie value
   * @param {Object} options - Cookie options (expires, path, secure, etc.)
   */
  set(name, value, options = {}) {
    let cookieString = `${encodeURIComponent(name)}=${encodeURIComponent(value)}`;
    
    if (options.expires) {
      cookieString += `; expires=${options.expires.toUTCString()}`;
    }
    
    if (options.maxAge) {
      cookieString += `; max-age=${options.maxAge}`;
    }
    
    if (options.path) {
      cookieString += `; path=${options.path}`;
    }
    
    if (options.domain) {
      cookieString += `; domain=${options.domain}`;
    }
    
    if (options.secure) {
      cookieString += '; secure';
    }
    
    if (options.httpOnly) {
      cookieString += '; httponly';
    }
    
    if (options.sameSite) {
      cookieString += `; samesite=${options.sameSite}`;
    }
    
    document.cookie = cookieString;
  },

  /**
   * Get a cookie value by name
   * @param {string} name - Cookie name
   * @returns {string|null} Cookie value or null if not found
   */
  get(name) {
    const match = document.cookie.match(new RegExp(`(^| )${encodeURIComponent(name)}=([^;]+)`));
    return match ? decodeURIComponent(match[2]) : null;
  },

  /**
   * Remove a cookie by name
   * @param {string} name - Cookie name
   * @param {Object} options - Cookie options (path, domain)
   */
  remove(name, options = {}) {
    this.set(name, '', {
      ...options,
      expires: new Date(0)
    });
  }
};

/**
 * JWT Token validation utilities
 */
const TokenValidator = {
  /**
   * Decode JWT token payload without verification
   * @param {string} token - JWT token
   * @returns {Object|null} Decoded payload or null if invalid
   */
  decodePayload(token) {
    try {
      if (!token || typeof token !== 'string') {
        return null;
      }

      const parts = token.split('.');
      if (parts.length !== 3) {
        return null;
      }

      // Decode the payload (second part)
      const payload = parts[1];
      const decoded = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
      return JSON.parse(decoded);
    } catch (error) {
      console.error('Error decoding JWT token:', error);
      return null;
    }
  },

  /**
   * Check if token is expired
   * @param {string} token - JWT token
   * @returns {boolean} True if token is expired
   */
  isExpired(token) {
    const payload = this.decodePayload(token);
    if (!payload || !payload.exp) {
      return true;
    }

    // JWT exp is in seconds, Date.now() is in milliseconds
    const currentTime = Math.floor(Date.now() / 1000);
    return payload.exp < currentTime;
  },

  /**
   * Check if token is valid (exists and not expired)
   * @param {string} token - JWT token
   * @returns {boolean} True if token is valid
   */
  isValid(token) {
    if (!token || typeof token !== 'string') {
      return false;
    }

    // Basic format check
    const parts = token.split('.');
    if (parts.length !== 3) {
      return false;
    }

    // Check expiration
    return !this.isExpired(token);
  },

  /**
   * Get token expiration time
   * @param {string} token - JWT token
   * @returns {Date|null} Expiration date or null if invalid
   */
  getExpirationDate(token) {
    const payload = this.decodePayload(token);
    if (!payload || !payload.exp) {
      return null;
    }

    return new Date(payload.exp * 1000);
  },

  /**
   * Get user information from token
   * @param {string} token - JWT token
   * @returns {Object|null} User info or null if invalid
   */
  getUserInfo(token) {
    const payload = this.decodePayload(token);
    if (!payload) {
      return null;
    }

    // Extract common user fields from JWT payload
    return {
      user_id: payload.user_id || payload.sub,
      email: payload.email,
      name: payload.name,
      role: payload.role,
      isActive: payload.isActive,
      iat: payload.iat,
      exp: payload.exp
    };
  }
};

/**
 * Token Storage Manager
 * Handles storing and retrieving tokens with cookies and localStorage fallback
 */
const TokenStorage = {
  /**
   * Store JWT token securely
   * @param {string} token - JWT token to store
   * @param {Object} options - Storage options
   */
  setToken(token, options = {}) {
    if (!token) {
      console.warn('Attempted to store empty token');
      return;
    }

    // Validate token before storing
    if (!TokenValidator.isValid(token)) {
      console.warn('Attempted to store invalid or expired token');
      return;
    }

    const expirationDate = TokenValidator.getExpirationDate(token);
    
    try {
      // Try to store in cookies first (preferred for security)
      CookieUtils.set(TOKEN_COOKIE_NAME, token, {
        expires: expirationDate,
        path: '/',
        secure: window.location.protocol === 'https:',
        sameSite: 'strict',
        ...options
      });
    } catch (error) {
      console.warn('Failed to store token in cookies, falling back to localStorage:', error);
    }

    // Always store in localStorage as fallback
    try {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } catch (error) {
      console.error('Failed to store token in localStorage:', error);
    }
  },

  /**
   * Retrieve JWT token
   * @returns {string|null} JWT token or null if not found/invalid
   */
  getToken() {
    let token = null;

    // Try to get from cookies first
    try {
      token = CookieUtils.get(TOKEN_COOKIE_NAME);
    } catch (error) {
      console.warn('Failed to retrieve token from cookies:', error);
    }

    // Fallback to localStorage if cookie not found
    if (!token) {
      try {
        token = localStorage.getItem(TOKEN_STORAGE_KEY);
      } catch (error) {
        console.warn('Failed to retrieve token from localStorage:', error);
      }
    }

    // Validate token before returning
    if (token && TokenValidator.isValid(token)) {
      return token;
    }

    // If token is invalid or expired, clean it up
    if (token) {
      this.removeToken();
    }

    return null;
  },

  /**
   * Remove JWT token from all storage locations
   */
  removeToken() {
    try {
      CookieUtils.remove(TOKEN_COOKIE_NAME, { path: '/' });
    } catch (error) {
      console.warn('Failed to remove token from cookies:', error);
    }

    try {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    } catch (error) {
      console.warn('Failed to remove token from localStorage:', error);
    }
  },

  /**
   * Check if user has a valid token
   * @returns {boolean} True if valid token exists
   */
  hasValidToken() {
    const token = this.getToken();
    return token !== null;
  }
};

/**
 * User Data Storage Manager
 * Handles storing and retrieving user data
 */
const UserStorage = {
  /**
   * Store user data
   * @param {Object} user - User data object
   */
  setUser(user) {
    if (!user) {
      console.warn('Attempted to store empty user data');
      return;
    }

    try {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    } catch (error) {
      console.error('Failed to store user data:', error);
    }
  },

  /**
   * Retrieve user data
   * @returns {Object|null} User data or null if not found
   */
  getUser() {
    try {
      const userData = localStorage.getItem(USER_STORAGE_KEY);
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.warn('Failed to retrieve user data:', error);
      return null;
    }
  },

  /**
   * Remove user data
   */
  removeUser() {
    try {
      localStorage.removeItem(USER_STORAGE_KEY);
    } catch (error) {
      console.warn('Failed to remove user data:', error);
    }
  }
};

/**
 * Auth State Manager
 * High-level authentication state management
 */
const AuthState = {
  /**
   * Store authentication data (token and user)
   * @param {string} token - JWT token
   * @param {Object} user - User data
   */
  setAuthData(token, user) {
    TokenStorage.setToken(token);
    if (user) {
      UserStorage.setUser(user);
    }
  },

  /**
   * Get current authentication data
   * @returns {Object} Object containing token and user data
   */
  getAuthData() {
    const token = TokenStorage.getToken();
    let user = UserStorage.getUser();

    // If we have a token but no user data, try to extract from token
    if (token && !user) {
      user = TokenValidator.getUserInfo(token);
      if (user) {
        UserStorage.setUser(user);
      }
    }

    return { token, user };
  },

  /**
   * Clear all authentication data
   */
  clearAuthData() {
    TokenStorage.removeToken();
    UserStorage.removeUser();
  },

  /**
   * Check if user is authenticated
   * @returns {boolean} True if user is authenticated with valid token
   */
  isAuthenticated() {
    return TokenStorage.hasValidToken();
  },

  /**
   * Get current user information
   * @returns {Object|null} User data or null if not authenticated
   */
  getCurrentUser() {
    const { user } = this.getAuthData();
    return user;
  },

  /**
   * Check if current user has specific role
   * @param {string} role - Role to check
   * @returns {boolean} True if user has the specified role
   */
  hasRole(role) {
    const user = this.getCurrentUser();
    return user && user.role === role;
  },

  /**
   * Check if current user is admin
   * @returns {boolean} True if user is SuperAdmin
   */
  isAdmin() {
    return this.hasRole('SuperAdmin');
  },

  /**
   * Check if current user is salesperson
   * @returns {boolean} True if user is SalesPerson
   */
  isSalesPerson() {
    return this.hasRole('SalesPerson');
  }
};

// Export all utilities
export {
  CookieUtils,
  TokenValidator,
  TokenStorage,
  UserStorage,
  AuthState
};

// Export default as AuthState for convenience
export default AuthState;