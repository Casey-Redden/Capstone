/**
 * Authentication Context - Global User State Management
 * 
 * This context provides authentication state and methods throughout the React application.
 * It handles:
 * - User login/logout/registration
 * - JWT token management (localStorage and API headers)
 * - User data persistence and updates
 * - Authentication status loading states
 * 
 * The context integrates with the backend API to maintain user sessions
 * and provides a consistent authentication interface for all components.
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api'; // Axios instance configured for API communication

// Create the authentication context
const AuthContext = createContext();

/**
 * useAuth Hook
 * 
 * Custom hook that provides access to the authentication context.
 * Must be used within components wrapped by AuthProvider.
 * 
 * @returns {Object} Authentication context value containing user state and methods
 * @throws {Error} If used outside of AuthProvider
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

/**
 * AuthProvider Component
 * 
 * This component provides the authentication context to its children.
 * It manages user state and authentication methods for the entire application.
 * 
 * @param {Object} props
 * @param {React.ReactNode} props.children - Child components that will have access to auth context
 */
export const AuthProvider = ({ children }) => {
  // User state: null = not authenticated, object = authenticated user data
  const [user, setUser] = useState(null);
  
  // Loading state: true while checking authentication status on app startup
  const [loading, setLoading] = useState(true);

  /**
   * Authentication Initialization Effect
   * 
   * Runs once when the component mounts to check if user has a stored token
   * and attempt to restore their session.
   */
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      // Set the authorization header for all API requests
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      // Verify token is still valid and fetch user data
      fetchUser();
    } else {
      // No token found, user is not authenticated
      setLoading(false);
    }
  }, []);

  /**
   * Fetch User Data
   * 
   * Retrieves current user information from the backend using stored JWT token.
   * If token is invalid or expired, clears stored authentication data.
   */
  const fetchUser = async () => {
    try {
      const response = await api.get('/auth/me');
      setUser(response.data.user);
    } catch (error) {
      console.error('Failed to fetch user:', error);
      // Token is invalid or expired, clear stored authentication
      localStorage.removeItem('token');
      delete api.defaults.headers.common['Authorization'];
    } finally {
      setLoading(false);
    }
  };

  /**
   * User Login
   * 
   * Authenticates user with email and password, stores JWT token, and sets user state.
   * 
   * @param {string} email - User's email address
   * @param {string} password - User's password
   * @returns {Object} Result object with success boolean and optional error message
   */
  const login = async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      const { token, user } = response.data;
      
      // Store token in localStorage for persistence across browser sessions
      localStorage.setItem('token', token);
      
      // Set authorization header for all future API requests
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
      // Update user state to trigger re-renders across the app
      setUser(user);
      
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed'
      };
    }
  };

  /**
   * User Registration
   * 
   * Creates new user account, automatically logs them in, and sets user state.
   * 
   * @param {Object} userData - Registration form data (firstName, lastName, email, password, etc.)
   * @returns {Object} Result object with success boolean and optional error message
   */
  const register = async (userData) => {
    try {
      const response = await api.post('/auth/register', userData);
      const { token, user } = response.data;
      
      // Same process as login: store token, set headers, update state
      localStorage.setItem('token', token);
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      setUser(user);
      
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed'
      };
    }
  };

  /**
   * User Logout
   * 
   * Clears authentication data from localStorage, API headers, and user state.
   * This effectively logs the user out and triggers app-wide re-renders.
   */
  const logout = () => {
    localStorage.removeItem('token');                          // Remove stored token
    delete api.defaults.headers.common['Authorization'];       // Remove API auth header
    setUser(null);                                            // Clear user state
  };

  /**
   * Update User Data
   * 
   * Updates the user state with new data (typically after profile updates).
   * This allows components to react to user data changes without requiring a full refetch.
   * 
   * @param {Object} updatedUser - Updated user data object
   */
  const updateUser = (updatedUser) => {
    setUser(updatedUser);
  };

  /**
   * Context Value Object
   * 
   * This object contains all the state and methods that will be available
   * to components that use the useAuth hook.
   */
  const value = {
    user,        // Current user object (null if not authenticated)
    loading,     // Boolean indicating if authentication status is being determined
    login,       // Function to authenticate user
    register,    // Function to create new user account
    logout,      // Function to clear authentication
    updateUser,  // Function to update user data in state
    fetchUser    // Function to refetch user data from server
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};