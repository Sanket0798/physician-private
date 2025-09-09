// Test file for axios request interceptors
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import axios from 'axios';

// Mock the auth module before importing the api
vi.mock('../../lib/auth.js', () => ({
  TokenStorage: {
    getToken: vi.fn()
  }
}));

// Mock axios to avoid actual network requests
vi.mock('axios', () => {
  const mockAxios = {
    create: vi.fn(() => mockAxios),
    interceptors: {
      request: {
        use: vi.fn()
      },
      response: {
        use: vi.fn()
      }
    },
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
    request: vi.fn()
  };
  return { default: mockAxios };
});

describe('Axios Request Interceptors', () => {
  let mockTokenStorage;
  let requestInterceptor;

  beforeEach(async () => {
    // Clear all mocks before each test
    vi.clearAllMocks();
    
    // Get the mocked TokenStorage
    const { TokenStorage } = await import('../../lib/auth.js');
    mockTokenStorage = TokenStorage;

    // Import the api module to trigger interceptor setup
    await import('../axios.js');

    // Get the request interceptor function that was registered
    const requestInterceptorCalls = axios.interceptors.request.use.mock.calls;
    if (requestInterceptorCalls.length > 0) {
      requestInterceptor = requestInterceptorCalls[requestInterceptorCalls.length - 1][0];
    }
  });

  afterEach(() => {
    // Clean up after each test
    vi.restoreAllMocks();
  });

  it('should register request interceptor', () => {
    expect(axios.interceptors.request.use).toHaveBeenCalled();
    expect(requestInterceptor).toBeDefined();
    expect(typeof requestInterceptor).toBe('function');
  });

  it('should add Authorization header when token is available', () => {
    // Mock token
    const mockToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyX2lkIjoiMTIzIiwiZW1haWwiOiJ0ZXN0QGV4YW1wbGUuY29tIiwicm9sZSI6IlNhbGVzUGVyc29uIiwiaWF0IjoxNzA5NTUwMDAwLCJleHAiOjk5OTk5OTk5OTl9.test-signature';
    
    // Mock TokenStorage.getToken to return the mock token
    mockTokenStorage.getToken.mockReturnValue(mockToken);

    // Create a mock config object
    const mockConfig = {
      headers: {
        'Content-Type': 'application/json'
      }
    };

    // Call the interceptor function
    const result = requestInterceptor(mockConfig);

    // Verify that the Authorization header was added
    expect(result.headers.Authorization).toBe(`Bearer ${mockToken}`);
    expect(result.headers['Content-Type']).toBe('application/json');
  });

  it('should not add Authorization header when no token is available', () => {
    // Mock TokenStorage.getToken to return null
    mockTokenStorage.getToken.mockReturnValue(null);

    // Create a mock config object
    const mockConfig = {
      headers: {
        'Content-Type': 'application/json'
      }
    };

    // Call the interceptor function
    const result = requestInterceptor(mockConfig);

    // Verify that no Authorization header was added
    expect(result.headers.Authorization).toBeUndefined();
    expect(result.headers['Content-Type']).toBe('application/json');
  });

  it('should not add Authorization header when token is empty string', () => {
    // Mock TokenStorage.getToken to return empty string
    mockTokenStorage.getToken.mockReturnValue('');

    // Create a mock config object
    const mockConfig = {
      headers: {
        'Content-Type': 'application/json'
      }
    };

    // Call the interceptor function
    const result = requestInterceptor(mockConfig);

    // Verify that no Authorization header was added
    expect(result.headers.Authorization).toBeUndefined();
    expect(result.headers['Content-Type']).toBe('application/json');
  });

  it('should preserve existing headers while adding Authorization', () => {
    // Mock token
    const mockToken = 'test-jwt-token';
    mockTokenStorage.getToken.mockReturnValue(mockToken);

    // Create a mock config object with existing headers
    const mockConfig = {
      headers: {
        'Content-Type': 'application/json',
        'Custom-Header': 'custom-value',
        'X-Request-ID': '12345'
      }
    };

    // Call the interceptor function
    const result = requestInterceptor(mockConfig);

    // Verify that both existing headers and Authorization header are present
    expect(result.headers.Authorization).toBe(`Bearer ${mockToken}`);
    expect(result.headers['Content-Type']).toBe('application/json');
    expect(result.headers['Custom-Header']).toBe('custom-value');
    expect(result.headers['X-Request-ID']).toBe('12345');
  });

  it('should handle interceptor errors gracefully', () => {
    // Mock TokenStorage.getToken to throw an error
    mockTokenStorage.getToken.mockImplementation(() => {
      throw new Error('Token retrieval failed');
    });

    // Create a mock config object
    const mockConfig = {
      headers: {
        'Content-Type': 'application/json'
      }
    };

    // The interceptor should handle the error and not add Authorization header
    expect(() => {
      const result = requestInterceptor(mockConfig);
      expect(result.headers.Authorization).toBeUndefined();
      expect(result.headers['Content-Type']).toBe('application/json');
    }).not.toThrow();
  });

  it('should call TokenStorage.getToken when interceptor runs', () => {
    // Mock token
    const mockToken = 'test-token';
    mockTokenStorage.getToken.mockReturnValue(mockToken);

    // Create a mock config object
    const mockConfig = {
      headers: {}
    };

    // Call the interceptor function
    requestInterceptor(mockConfig);

    // Verify that TokenStorage.getToken was called
    expect(mockTokenStorage.getToken).toHaveBeenCalledTimes(1);
  });
});