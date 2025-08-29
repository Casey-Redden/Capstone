/**
 * CENTRALIZED ERROR HANDLING MIDDLEWARE
 * 
 * This middleware provides centralized error handling for the entire Express application.
 * It demonstrates several important concepts:
 * 
 * Key Learning Concepts:
 * - Express error handling middleware pattern (4 parameters)
 * - Error transformation and normalization
 * - Logging with contextual information
 * - Database-specific error handling
 * - JWT error handling
 * - Environment-specific error responses
 * - HTTP status code management
 * 
 * How Express Error Handling Works:
 * 1. Any middleware that calls next(error) passes control here
 * 2. This middleware is defined with 4 parameters (err, req, res, next)
 * 3. Express automatically recognizes it as error handling middleware
 * 4. It should be the LAST middleware in the application
 * 
 * Benefits:
 * - Consistent error response format across all endpoints
 * - Centralized logging of all errors
 * - User-friendly error messages (no internal details leaked)
 * - Environment-specific behavior (detailed errors in dev, minimal in prod)
 */

const logger = require('../config/logger');

/**
 * Main Error Handler Function
 * 
 * @param {Error} err - The error object passed from other middleware
 * @param {Object} req - Express request object  
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function (not used in error handlers)
 */
const errorHandler = (err, req, res, next) => {
  // Create a copy of the error to avoid modifying the original
  let error = { ...err };
  error.message = err.message;

  // LOG ALL ERRORS with contextual information for debugging
  // This helps with monitoring and troubleshooting in production
  logger.error(`Error: ${err.message}`, {
    stack: err.stack,           // Full error stack trace
    url: req.originalUrl,       // Which endpoint caused the error
    method: req.method,         // HTTP method used
    ip: req.ip,                 // Client IP address
    userAgent: req.get('User-Agent') // Client browser/app info
  });

  // SPECIFIC ERROR TYPE HANDLING
  // Transform database and system errors into user-friendly messages
  
  // MongoDB Cast Error - Invalid ObjectId format
  if (err.name === 'CastError') {
    const message = 'Resource not found';
    error = { message, statusCode: 404 };
  }

  // MongoDB Duplicate Key Error - Unique constraint violation
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    const message = `Duplicate field value: ${field}`;
    error = { message, statusCode: 400 };
  }

  // Mongoose Validation Error - Schema validation failed
  if (err.name === 'ValidationError') {
    // Combine all validation error messages into a single string
    const message = Object.values(err.errors).map(val => val.message).join(', ');
    error = { message, statusCode: 400 };
  }

  // JWT Authentication Errors
  if (err.name === 'JsonWebTokenError') {
    const message = 'Invalid token';
    error = { message, statusCode: 401 };
  }

  if (err.name === 'TokenExpiredError') {
    const message = 'Token expired';
    error = { message, statusCode: 401 };
  }

  // SEND STANDARDIZED ERROR RESPONSE
  res.status(error.statusCode || 500).json({
    success: false,  // Consistent response format
    message: error.message || 'Server Error',
    // Include stack trace only in development (security consideration)
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

module.exports = errorHandler;