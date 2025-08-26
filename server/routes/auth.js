/**
 * AUTHENTICATION ROUTES MODULE
 * 
 * This file handles all user authentication endpoints for Big Brain University.
 * 
 * Key Learning Concepts for Web Development Students:
 * - Express.js router setup and middleware
 * - JWT (JSON Web Token) authentication flow
 * - Password hashing and security best practices
 * - Input validation and sanitization
 * - Error handling in API endpoints
 * - Logging and monitoring
 * - HTTP status codes and REST API design
 * - Async/await patterns in Node.js
 * 
 * Endpoints provided:
 * - POST /register - Create new user account
 * - POST /login - Authenticate existing user
 * - GET /me - Get current user profile (requires authentication)
 * 
 * For Students: This demonstrates a complete authentication system
 * following modern security practices and API design patterns.
 */

// Import required dependencies
const express = require('express');                    // Web framework for Node.js
const passport = require('passport');                  // Authentication middleware
const jwt = require('jsonwebtoken');                   // JWT token creation/verification
const User = require('../models/User');                // User data model
const logger = require('../config/logger');            // Logging utility
const { validate, userRegistrationSchema, userLoginSchema } = require('../middleware/validation');
const asyncHandler = require('../utils/asyncHandler'); // Error handling wrapper

// Create Express router instance
const router = express.Router();

/**
 * JWT TOKEN GENERATION UTILITY
 * 
 * For Students: This function creates a JWT token that contains the user's ID
 * and expires after 24 hours. JWTs are used for stateless authentication.
 * 
 * @param {string} userId - MongoDB user ID
 * @returns {string} JWT token
 */
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },                    // Payload - data stored in the token
    process.env.JWT_SECRET,            // Secret key for signing (kept in environment variables)
    { expiresIn: '24h' }              // Token expires after 24 hours
  );
};

/**
 * USER REGISTRATION ENDPOINT
 * 
 * POST /api/auth/register
 * 
 * For Students: This endpoint demonstrates:
 * - Input validation using middleware
 * - Duplicate email checking
 * - Password hashing (handled by User model)
 * - JWT token generation
 * - Proper HTTP status codes
 * - Error logging and security considerations
 * 
 * The validate() middleware runs first to check input format,
 * then asyncHandler() catches any thrown errors automatically.
 */
router.post('/register', validate(userRegistrationSchema), asyncHandler(async (req, res) => {
  // DESTRUCTURE REQUEST BODY
  // Extract the fields we need from the request body
  const { firstName, lastName, email, password, phone, dateOfBirth, address } = req.body;

  // CHECK FOR EXISTING USER
  // Prevent duplicate accounts with the same email address
  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    // Log security event for monitoring
    logger.warn(`Registration attempt with existing email: ${email}`);
    
    // Return error response with appropriate HTTP status
    return res.status(400).json({
      success: false,
      message: 'User with this email already exists'
    });
  }

  // CREATE NEW USER
  // The User model will automatically hash the password before saving
  const user = new User({
    firstName,
    lastName,
    email: email.toLowerCase(),    // Store emails in lowercase for consistency
    password,                      // This will be hashed by the User model pre-save hook
    phone,
    dateOfBirth,
    address
  });

  // SAVE TO DATABASE
  // This triggers the User model's pre-save middleware (password hashing, etc.)
  await user.save();

  // GENERATE JWT TOKEN
  // Create a token that the client can use for authenticated requests
  const token = generateToken(user._id);

  // LOG SUCCESSFUL REGISTRATION
  logger.info(`New user registered: ${user.email}`);

  // SEND SUCCESS RESPONSE
  // HTTP 201 = Created (new resource was successfully created)
  res.status(201).json({
    success: true,
    message: 'User registered successfully',
    token,              // JWT token for immediate login
    user: {             // User data (excluding sensitive information)
      id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      studentId: user.studentId,
      role: user.role
    }
  });
}));

router.post('/login', validate(userLoginSchema), (req, res, next) => {
  passport.authenticate('local', { session: false }, (err, user, info) => {
    if (err) {
      logger.error(`Login error: ${err.message}`);
      return res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }

    if (!user) {
      return res.status(401).json({
        success: false,
        message: info.message || 'Invalid credentials'
      });
    }

    const token = generateToken(user._id);

    logger.info(`User logged in: ${user.email}`);

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        studentId: user.studentId,
        role: user.role
      }
    });
  })(req, res, next);
});

router.post('/logout', (req, res) => {
  logger.info(`User logged out: ${req.user?.email || 'Unknown'}`);
  res.json({
    success: true,
    message: 'Logout successful'
  });
});

router.get('/me', passport.authenticate('jwt', { session: false }), asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
    .select('-password')
    .populate('enrolledCourses');

  res.json({
    success: true,
    user
  });
}));

module.exports = router;