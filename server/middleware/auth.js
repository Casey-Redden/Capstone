/**
 * AUTHENTICATION MIDDLEWARE MODULE
 * 
 * This module provides middleware functions for protecting API routes with authentication
 * and authorization. It demonstrates key concepts in web security:
 * - JWT (JSON Web Token) authentication
 * - Role-based access control (RBAC)
 * - Authorization vs Authentication
 * - Middleware chaining in Express.js
 * 
 * Learning Objectives:
 * - Understanding how middleware functions work in Express
 * - Implementing JWT-based authentication
 * - Creating reusable authorization logic
 * - Proper error handling and HTTP status codes
 */

const passport = require('passport');        // Authentication middleware
const logger = require('../config/logger');  // For security event logging

/**
 * JWT AUTHENTICATION MIDDLEWARE
 * 
 * This middleware validates JWT tokens and authenticates users.
 * It must be applied to any route that requires user authentication.
 * 
 * How it works:
 * 1. Extracts JWT token from the Authorization header
 * 2. Validates the token using the secret key
 * 3. If valid, attaches user information to req.user
 * 4. If invalid, returns 401 Unauthorized
 * 
 * Usage in routes: app.get('/protected', authenticateJWT, handlerFunction)
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object  
 * @param {Function} next - Express next middleware function
 */
exports.authenticateJWT = (req, res, next) => {
  // Use Passport's JWT strategy to authenticate the request
  // session: false means we don't use sessions (stateless authentication)
  passport.authenticate('jwt', { session: false }, (err, user, info) => {
    // Handle authentication errors (server-side issues)
    if (err) {
      logger.error(`JWT authentication error: ${err.message}`);
      return res.status(500).json({ 
        success: false, 
        message: 'Authentication error' 
      });
    }
    
    // Handle invalid or missing tokens (client-side issues)
    if (!user) {
      // Log security event for monitoring
      logger.warn(`Unauthorized access attempt to ${req.originalUrl}`);
      return res.status(401).json({ 
        success: false, 
        message: 'Access denied. Please log in.' 
      });
    }
    
    // Authentication successful - attach user to request object
    // This makes user data available to subsequent middleware and route handlers
    req.user = user;
    next(); // Continue to next middleware/route handler
  })(req, res, next);
};

/**
 * ADMIN AUTHORIZATION MIDDLEWARE
 * 
 * This middleware enforces admin-only access to protected routes.
 * It demonstrates the difference between authentication and authorization:
 * - Authentication: "Who are you?" (handled by authenticateJWT)
 * - Authorization: "What are you allowed to do?" (handled here)
 * 
 * Important: This middleware should ALWAYS be used AFTER authenticateJWT
 * 
 * Usage: app.get('/admin-only', authenticateJWT, requireAdmin, handlerFunction)
 * 
 * @param {Object} req - Express request object (must have req.user from authenticateJWT)
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
exports.requireAdmin = (req, res, next) => {
  // Double-check authentication (defensive programming)
  if (!req.user) {
    return res.status(401).json({ 
      success: false, 
      message: 'Access denied. Please log in.' 
    });
  }
  
  // Check if user has admin role
  if (req.user.role !== 'admin') {
    // Log security event for monitoring potential privilege escalation attempts
    logger.warn(`Non-admin user ${req.user.email} attempted to access admin endpoint: ${req.originalUrl}`);
    return res.status(403).json({ // 403 Forbidden (different from 401 Unauthorized)
      success: false, 
      message: 'Access denied. Admin privileges required.' 
    });
  }
  
  // User is authenticated AND authorized - continue to route handler
  next();
};

/**
 * STUDENT AUTHORIZATION MIDDLEWARE
 * 
 * This middleware restricts access to student-only routes.
 * Less commonly used than requireAdmin, but useful for routes that
 * should only be accessed by students (not admins).
 * 
 * @param {Object} req - Express request object (must have req.user)
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
exports.requireStudent = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ 
      success: false, 
      message: 'Access denied. Please log in.' 
    });
  }
  
  if (req.user.role !== 'student') {
    return res.status(403).json({ 
      success: false, 
      message: 'Access denied. Student privileges required.' 
    });
  }
  
  next();
};

/**
 * SELF-OR-ADMIN AUTHORIZATION MIDDLEWARE
 * 
 * This middleware allows access if the user is either:
 * 1. An admin (can access any user's data)
 * 2. The owner of the data (can access their own data)
 * 
 * This is commonly used for user profile routes where users should be able
 * to view/edit their own data, and admins should be able to manage any user.
 * 
 * Example: GET /api/users/:userId
 * - User can access /api/users/their-own-id
 * - Admin can access /api/users/any-user-id
 * - User cannot access /api/users/someone-else-id
 * 
 * @param {Object} req - Express request object (must have req.user and req.params.userId)
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
exports.requireSelfOrAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ 
      success: false, 
      message: 'Access denied. Please log in.' 
    });
  }
  
  // Check authorization conditions
  const isAdmin = req.user.role === 'admin';
  const isSelf = req.user._id.toString() === req.params.userId;
  
  // Allow access if user is admin OR accessing their own data
  if (!isAdmin && !isSelf) {
    // Log potential data access violation
    logger.warn(`User ${req.user.email} attempted unauthorized access to user data: ${req.params.userId}`);
    return res.status(403).json({ 
      success: false, 
      message: 'Access denied. You can only access your own data.' 
    });
  }
  
  // Authorization successful
  next();
};