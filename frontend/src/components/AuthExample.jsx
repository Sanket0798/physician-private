// Example component demonstrating JWT auth utilities usage
import React from 'react';
import { useAuth } from '../hooks/useAuth';
import { AuthState, TokenValidator } from '../lib/auth.js';

/**
 * Example component showing how to use JWT auth utilities
 * This is for demonstration purposes and can be removed after integration
 */
const AuthExample = () => {
  const { user, isAuthenticated, isAdmin, isSalesPerson, getToken } = useAuth();

  const handleTokenInfo = () => {
    const token = getToken();
    if (token) {
      const tokenInfo = TokenValidator.getUserInfo(token);
      const expirationDate = TokenValidator.getExpirationDate(token);
      const isExpired = TokenValidator.isExpired(token);
      
      console.log('Token Info:', {
        tokenInfo,
        expirationDate,
        isExpired,
        isValid: TokenValidator.isValid(token)
      });
    } else {
      console.log('No token found');
    }
  };

  const handleAuthStateInfo = () => {
    const authData = AuthState.getAuthData();
    console.log('Auth State:', {
      hasToken: !!authData.token,
      hasUser: !!authData.user,
      isAuthenticated: AuthState.isAuthenticated(),
      currentUser: AuthState.getCurrentUser()
    });
  };

  if (!isAuthenticated()) {
    return (
      <div className="p-4 border rounded-lg bg-gray-50">
        <h3 className="text-lg font-semibold mb-2">Auth Utilities Demo</h3>
        <p className="text-gray-600 mb-4">User is not authenticated</p>
        <div className="space-x-2">
          <button 
            onClick={handleAuthStateInfo}
            className="px-3 py-1 bg-blue-500 text-white rounded text-sm"
          >
            Check Auth State
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 border rounded-lg bg-green-50">
      <h3 className="text-lg font-semibold mb-2">Auth Utilities Demo</h3>
      
      <div className="mb-4">
        <h4 className="font-medium mb-2">User Information:</h4>
        <div className="text-sm space-y-1">
          <p><strong>Name:</strong> {user?.name || 'N/A'}</p>
          <p><strong>Email:</strong> {user?.email || 'N/A'}</p>
          <p><strong>Role:</strong> {user?.role || 'N/A'}</p>
          <p><strong>Is Admin:</strong> {isAdmin() ? 'Yes' : 'No'}</p>
          <p><strong>Is SalesPerson:</strong> {isSalesPerson() ? 'Yes' : 'No'}</p>
        </div>
      </div>

      <div className="space-x-2">
        <button 
          onClick={handleTokenInfo}
          className="px-3 py-1 bg-blue-500 text-white rounded text-sm"
        >
          Show Token Info
        </button>
        <button 
          onClick={handleAuthStateInfo}
          className="px-3 py-1 bg-green-500 text-white rounded text-sm"
        >
          Show Auth State
        </button>
      </div>

      <div className="mt-4 p-3 bg-white rounded border">
        <h5 className="font-medium mb-2">Available Utilities:</h5>
        <ul className="text-sm space-y-1 text-gray-600">
          <li>✓ Token storage (cookies + localStorage fallback)</li>
          <li>✓ Token validation and expiration checking</li>
          <li>✓ User role checking (isAdmin, isSalesPerson, hasRole)</li>
          <li>✓ Automatic token cleanup on expiration</li>
          <li>✓ Secure token retrieval mechanism</li>
          <li>✓ Auth state management utilities</li>
        </ul>
      </div>
    </div>
  );
};

export default AuthExample;