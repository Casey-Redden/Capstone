/**
 * API SERVICE MODULE
 * 
 * This module sets up and configures all HTTP requests to the Big Brain University backend.
 * 
 * Key Learning Concepts for Web Development Students:
 * - Axios HTTP client setup and configuration
 * - API interceptors for global request/response handling
 * - Environment variable usage for configuration
 * - Automatic token management and authentication
 * - Error handling and automatic logout on 401 errors
 * - Organized API endpoint grouping
 * - RESTful API patterns and HTTP methods
 * 
 * For Students: This demonstrates how to create a centralized API service
 * that handles all communication with your backend server, including
 * authentication, error handling, and request/response transformation.
 */

import axios from 'axios';

// CONFIGURATION
// Use environment variable for API URL, fallback to '/api' for development
const API_BASE_URL = process.env.REACT_APP_API_URL || '/api';

/**
 * AXIOS INSTANCE SETUP
 * 
 * For Students: This creates a configured axios instance that all API calls will use.
 * This allows us to set common configuration (base URL, headers) in one place.
 */
const api = axios.create({
  baseURL: API_BASE_URL,                    // All requests will be prefixed with this URL
  headers: {
    'Content-Type': 'application/json',     // Tell server we're sending JSON data
  },
});

/**
 * RESPONSE INTERCEPTOR
 * 
 * For Students: Interceptors run automatically on every request/response.
 * This interceptor handles authentication errors globally - if any API call
 * returns 401 (Unauthorized), it automatically logs the user out.
 * 
 * This prevents the need to handle 401 errors in every component.
 */
api.interceptors.response.use(
  // SUCCESS: Just pass the response through unchanged
  (response) => response,
  
  // ERROR: Handle authentication failures globally
  (error) => {
    // Check if the error is 401 Unauthorized
    if (error.response?.status === 401) {
      // Clear stored authentication data
      localStorage.removeItem('token');
      delete api.defaults.headers.common['Authorization'];
      
      // Redirect user to login page
      window.location.href = '/login';
    }
    
    // Re-throw the error so individual API calls can still handle it if needed
    return Promise.reject(error);
  }
);

/**
 * AUTHENTICATION API ENDPOINTS
 * 
 * For Students: This object groups all authentication-related API calls.
 * Notice how we use different HTTP methods for different operations:
 * - POST for login/register (creating sessions/users)
 * - GET for retrieving profile data
 */
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),        // POST: Create login session
  register: (userData) => api.post('/auth/register', userData),        // POST: Create new user account
  getProfile: () => api.get('/auth/me'),                               // GET: Retrieve current user data
  logout: () => api.post('/auth/logout'),                              // POST: End session
};

/**
 * USER MANAGEMENT API ENDPOINTS
 * 
 * For Students: This demonstrates RESTful API patterns:
 * - GET for reading data
 * - POST for creating new resources
 * - PUT for updating existing resources
 * - DELETE for removing resources
 * 
 * Notice the use of template literals (`/users/${userId}`) for dynamic URLs.
 */
export const userAPI = {
  getUsers: (params) => api.get('/users', { params }),                 // GET: List all users with optional filters
  getUser: (userId) => api.get(`/users/${userId}`),                   // GET: Get specific user by ID
  createUser: (userData) => api.post('/users', userData),             // POST: Create new user account
  updateUser: (userId, userData) => api.put(`/users/${userId}`, userData), // PUT: Update user information
  deleteUser: (userId) => api.delete(`/users/${userId}`),             // DELETE: Remove user account
  
  // ENROLLMENT-SPECIFIC ENDPOINTS
  enrollUser: (userId, courseId) => api.post(`/users/${userId}/enroll/${courseId}`),     // POST: Enroll user in course
  unenrollUser: (userId, courseId) => api.delete(`/users/${userId}/enroll/${courseId}`), // DELETE: Remove enrollment
};

/**
 * COURSE MANAGEMENT API ENDPOINTS
 * 
 * For Students: Similar RESTful pattern as users, but for course management.
 * This shows how to organize related API endpoints into logical groups.
 */
export const courseAPI = {
  getCourses: (params) => api.get('/courses', { params }),            // GET: List courses with filters/pagination
  getCourse: (courseId) => api.get(`/courses/${courseId}`),           // GET: Get specific course details
  createCourse: (courseData) => api.post('/courses', courseData),     // POST: Create new course
  updateCourse: (courseId, courseData) => api.put(`/courses/${courseId}`, courseData), // PUT: Update course
  deleteCourse: (courseId) => api.delete(`/courses/${courseId}`),     // DELETE: Remove course
  
  // STUDENT ENROLLMENT ENDPOINTS (from course perspective)
  enrollInCourse: (courseId) => api.post(`/courses/${courseId}/enroll`),        // POST: Current user enrolls
  unenrollFromCourse: (courseId) => api.delete(`/courses/${courseId}/enroll`),  // DELETE: Current user unenrolls
};

/**
 * DEFAULT EXPORT
 * 
 * For Students: We export the main axios instance as default so components
 * can import it directly if they need to make custom API calls that don't
 * fit into the predefined endpoint groups above.
 */
export default api;