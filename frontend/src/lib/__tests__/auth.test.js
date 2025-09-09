// Test file for JWT token storage and retrieval utilities
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TokenValidator, TokenStorage, AuthState } from '../auth.js';

// Mock localStorage and document.cookie
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};
global.localStorage = localStorageMock;

// Mock document.cookie
Object.defineProperty(document, 'cookie', {
  writable: true,
  value: '',
});

describe('TokenValidator', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('decodePayload', () => {
    it('should decode valid JWT payload', () => {
      // Create a simple JWT token for testing (header.payload.signature)
      const payload = { user_id: '123', email: 'test@example.com', exp: Math.floor(Date.now() / 1000) + 3600 };
      const encodedPayload = btoa(JSON.stringify(payload));
      const token = `header.${encodedPayload}.signature`;

      const decoded = TokenValidator.decodePayload(token);
      expect(decoded).toEqual(payload);
    });

    it('should return null for invalid token format', () => {
      expect(TokenValidator.decodePayload('invalid-token')).toBeNull();
      expect(TokenValidator.decodePayload('')).toBeNull();
      expect(TokenValidator.decodePayload(null)).toBeNull();
    });
  });

  describe('isExpired', () => {
    it('should return false for non-expired token', () => {
      const payload = { exp: Math.floor(Date.now() / 1000) + 3600 }; // 1 hour from now
      const encodedPayload = btoa(JSON.stringify(payload));
      const token = `header.${encodedPayload}.signature`;

      expect(TokenValidator.isExpired(token)).toBe(false);
    });

    it('should return true for expired token', () => {
      const payload = { exp: Math.floor(Date.now() / 1000) - 3600 }; // 1 hour ago
      const encodedPayload = btoa(JSON.stringify(payload));
      const token = `header.${encodedPayload}.signature`;

      expect(TokenValidator.isExpired(token)).toBe(true);
    });

    it('should return true for token without exp claim', () => {
      const payload = { user_id: '123' };
      const encodedPayload = btoa(JSON.stringify(payload));
      const token = `header.${encodedPayload}.signature`;

      expect(TokenValidator.isExpired(token)).toBe(true);
    });
  });

  describe('isValid', () => {
    it('should return true for valid non-expired token', () => {
      const payload = { exp: Math.floor(Date.now() / 1000) + 3600 };
      const encodedPayload = btoa(JSON.stringify(payload));
      const token = `header.${encodedPayload}.signature`;

      expect(TokenValidator.isValid(token)).toBe(true);
    });

    it('should return false for expired token', () => {
      const payload = { exp: Math.floor(Date.now() / 1000) - 3600 };
      const encodedPayload = btoa(JSON.stringify(payload));
      const token = `header.${encodedPayload}.signature`;

      expect(TokenValidator.isValid(token)).toBe(false);
    });

    it('should return false for invalid token format', () => {
      expect(TokenValidator.isValid('invalid')).toBe(false);
      expect(TokenValidator.isValid('')).toBe(false);
      expect(TokenValidator.isValid(null)).toBe(false);
    });
  });

  describe('getUserInfo', () => {
    it('should extract user info from token', () => {
      const payload = {
        user_id: '123',
        email: 'test@example.com',
        name: 'Test User',
        role: 'SalesPerson',
        isActive: true,
        exp: Math.floor(Date.now() / 1000) + 3600
      };
      const encodedPayload = btoa(JSON.stringify(payload));
      const token = `header.${encodedPayload}.signature`;

      const userInfo = TokenValidator.getUserInfo(token);
      expect(userInfo).toEqual(payload);
    });
  });
});

describe('TokenStorage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    document.cookie = '';
    localStorageMock.getItem.mockReturnValue(null);
  });

  describe('setToken', () => {
    it('should store valid token in localStorage', () => {
      const payload = { exp: Math.floor(Date.now() / 1000) + 3600 };
      const encodedPayload = btoa(JSON.stringify(payload));
      const token = `header.${encodedPayload}.signature`;

      TokenStorage.setToken(token);
      expect(localStorageMock.setItem).toHaveBeenCalledWith('auth_token', token);
    });

    it('should not store invalid token', () => {
      TokenStorage.setToken('invalid-token');
      expect(localStorageMock.setItem).not.toHaveBeenCalled();
    });

    it('should not store expired token', () => {
      const payload = { exp: Math.floor(Date.now() / 1000) - 3600 };
      const encodedPayload = btoa(JSON.stringify(payload));
      const token = `header.${encodedPayload}.signature`;

      TokenStorage.setToken(token);
      expect(localStorageMock.setItem).not.toHaveBeenCalled();
    });
  });

  describe('getToken', () => {
    it('should retrieve valid token from localStorage', () => {
      const payload = { exp: Math.floor(Date.now() / 1000) + 3600 };
      const encodedPayload = btoa(JSON.stringify(payload));
      const token = `header.${encodedPayload}.signature`;

      localStorageMock.getItem.mockReturnValue(token);

      const retrievedToken = TokenStorage.getToken();
      expect(retrievedToken).toBe(token);
    });

    it('should return null for expired token and clean it up', () => {
      const payload = { exp: Math.floor(Date.now() / 1000) - 3600 };
      const encodedPayload = btoa(JSON.stringify(payload));
      const token = `header.${encodedPayload}.signature`;

      localStorageMock.getItem.mockReturnValue(token);

      const retrievedToken = TokenStorage.getToken();
      expect(retrievedToken).toBeNull();
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('auth_token');
    });
  });

  describe('hasValidToken', () => {
    it('should return true when valid token exists', () => {
      const payload = { exp: Math.floor(Date.now() / 1000) + 3600 };
      const encodedPayload = btoa(JSON.stringify(payload));
      const token = `header.${encodedPayload}.signature`;

      localStorageMock.getItem.mockReturnValue(token);

      expect(TokenStorage.hasValidToken()).toBe(true);
    });

    it('should return false when no valid token exists', () => {
      localStorageMock.getItem.mockReturnValue(null);
      expect(TokenStorage.hasValidToken()).toBe(false);
    });
  });
});

describe('AuthState', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    document.cookie = '';
    localStorageMock.getItem.mockReturnValue(null);
  });

  describe('setAuthData', () => {
    it('should store both token and user data', () => {
      const payload = { exp: Math.floor(Date.now() / 1000) + 3600 };
      const encodedPayload = btoa(JSON.stringify(payload));
      const token = `header.${encodedPayload}.signature`;
      const user = { user_id: '123', email: 'test@example.com' };

      AuthState.setAuthData(token, user);

      expect(localStorageMock.setItem).toHaveBeenCalledWith('auth_token', token);
      expect(localStorageMock.setItem).toHaveBeenCalledWith('auth_user', JSON.stringify(user));
    });
  });

  describe('isAuthenticated', () => {
    it('should return true when valid token exists', () => {
      const payload = { exp: Math.floor(Date.now() / 1000) + 3600 };
      const encodedPayload = btoa(JSON.stringify(payload));
      const token = `header.${encodedPayload}.signature`;

      localStorageMock.getItem.mockReturnValue(token);

      expect(AuthState.isAuthenticated()).toBe(true);
    });

    it('should return false when no valid token exists', () => {
      expect(AuthState.isAuthenticated()).toBe(false);
    });
  });

  describe('hasRole', () => {
    it('should return true when user has specified role', () => {
      const user = { role: 'SuperAdmin' };
      localStorageMock.getItem.mockImplementation((key) => {
        if (key === 'auth_user') return JSON.stringify(user);
        return null;
      });

      expect(AuthState.hasRole('SuperAdmin')).toBe(true);
      expect(AuthState.hasRole('SalesPerson')).toBe(false);
    });
  });

  describe('isAdmin', () => {
    it('should return true for SuperAdmin role', () => {
      const user = { role: 'SuperAdmin' };
      localStorageMock.getItem.mockImplementation((key) => {
        if (key === 'auth_user') return JSON.stringify(user);
        return null;
      });

      expect(AuthState.isAdmin()).toBe(true);
    });
  });

  describe('isSalesPerson', () => {
    it('should return true for SalesPerson role', () => {
      const user = { role: 'SalesPerson' };
      localStorageMock.getItem.mockImplementation((key) => {
        if (key === 'auth_user') return JSON.stringify(user);
        return null;
      });

      expect(AuthState.isSalesPerson()).toBe(true);
    });
  });
});