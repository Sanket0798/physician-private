// src/api/api.js
import axios from "axios";
import { TokenStorage, AuthState } from "../lib/auth.js";
import { toast } from 'react-hot-toast';

// Helper: Get token using our auth utilities
const getAuthToken = () => {
  return TokenStorage.getToken();
};

// Create Axios instance
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api",
  withCredentials: true, // Always send cookies
  timeout: 10000, // Avoid hanging requests
  headers: {
    "Content-Type": "application/json",
  },
});

// Request Interceptor - Automatically adds JWT token to requests
api.interceptors.request.use(
  (config) => {
    try {
      const token = getAuthToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.warn('Failed to retrieve auth token for request:', error);
      // Continue with request even if token retrieval fails
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor - Handles authentication errors and user feedback
api.interceptors.response.use(
  (response) => {
    // Return the full response to maintain flexibility
    // Components can access response.data, response.status, etc.
    return response;
  },
  (error) => {
    if (error.response) {
      const { status, data } = error.response;
      const url = error.config?.url || '';
      
      // Log error details for debugging
      console.error(`API Error ${status}:`, {
        url,
        method: error.config?.method,
        status,
        data,
        message: error.message
      });

      if (status === 401) {
        // Only trigger automatic logout for authentication-related endpoints
        // Skip logout redirect for non-auth endpoints that might legitimately return 401
        const isAuthEndpoint = url.includes('/auth/') || url.includes('/me');
        
        if (isAuthEndpoint && AuthState.isAuthenticated()) {
          // Token expired or invalid → Clear auth state and redirect to login
          console.warn("Authentication failed - clearing auth state and redirecting to login");
          
          // Clear authentication data
          AuthState.clearAuthData();
          
          // Show user feedback
          toast.error("Session expired. Please login again.");
          
          // Redirect to login page
          window.location.href = "/auth";
        } else {
          // For non-auth endpoints, just show an error without automatic logout
          console.warn("Access denied for endpoint:", url);
          toast.error("Access denied. Please check your permissions.");
        }
        
      } else if (status === 403) {
        // Permission denied
        console.warn("Access denied - insufficient permissions");
        toast.error("You do not have permission to perform this action.");
        
      } else if (status >= 500) {
        // Server errors
        console.error("Server error occurred");
        const errorMessage = typeof data?.message === 'string' ? data.message : 
                            typeof data?.error === 'string' ? data.error : 
                            "Server error occurred. Please try again later.";
        toast.error(errorMessage);
        
      } else if (status >= 400) {
        // Client errors (400-499)
        console.warn("Client error occurred");
        const errorMessage = typeof data?.message === 'string' ? data.message : 
                            typeof data?.error === 'string' ? data.error : 
                            "An error occurred. Please check your input and try again.";
        toast.error(errorMessage);
      }
      
    } else if (error.request) {
      // Network error - no response received
      console.error("Network error - no response from server:", error.request);
      toast.error("Unable to connect to server. Please check your internet connection.");
      
    } else {
      // Request setup error
      console.error("Request setup error:", error.message);
      toast.error("An unexpected error occurred. Please try again.");
    }

    // Always reject the promise to allow components to handle errors if needed
    return Promise.reject(error);
  }
);

export default api;
