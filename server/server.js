/**
 * Student Registration App - Main Server Entry Point
 * 
 * This is the central server file that configures and starts the Express.js application.
 * It handles:
 * - Environment configuration and security setup
 * - Database connection initialization
 * - Authentication system configuration
 * - API route registration and middleware setup
 * - Production static file serving for React frontend
 * - Graceful shutdown handling
 */

// Load environment variables from parent directory .env file
require('dotenv').config({ path: '../.env' });

// Core dependencies for Express web server
const express = require('express');
const cors = require('cors');           // Cross-Origin Resource Sharing for frontend-backend communication
const helmet = require('helmet');       // Security middleware for HTTP headers
const morgan = require('morgan');       // HTTP request logging
const rateLimit = require('express-rate-limit'); // Rate limiting to prevent abuse
const passport = require('passport');   // Authentication middleware
const path = require('path');

// Custom configuration and middleware modules
const { connectDB } = require('./config/database');     // MongoDB connection setup
const logger = require('./config/logger');              // Winston logging configuration
const errorHandler = require('./middleware/errorHandler'); // Centralized error handling

// Route modules for different API endpoints
const authRoutes = require('./routes/auth');       // Authentication routes (login, register)
const userRoutes = require('./routes/users');      // User management routes
const courseRoutes = require('./routes/courses');  // Course management routes
const setupRoutes = require('./routes/setup');     // Development setup and seeding routes

// Initialize Express application
const app = express();

// Configure trust proxy for rate limiting (fixes X-Forwarded-For header warning)
app.set('trust proxy', 1);

// Initialize database connection (MongoDB with fallback to memory server for development)
connectDB();

// Configure Passport authentication strategies (Local and JWT)
require('./config/passport')(passport);

/**
 * SECURITY & MIDDLEWARE CONFIGURATION
 * Applied in specific order for optimal security and functionality
 */

// Rate limiting: Prevent abuse by limiting requests per IP
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 minutes window
  max: 100,                  // Maximum 100 requests per window per IP
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again later'
  }
});

// Apply security middleware stack
app.use(limiter);                    // Rate limiting (applied first to block excessive requests early)
app.use(helmet());                   // Security headers (XSS protection, content type sniffing, etc.)
app.use(cors({                       // Cross-Origin Resource Sharing configuration
  origin: process.env.CLIENT_URL || 'http://localhost:3000', // Allow requests from React frontend
  credentials: true                  // Allow cookies/auth headers to be sent
}));

// HTTP request logging: Integrates Morgan with Winston logger
app.use(morgan('combined', {
  stream: {
    write: (message) => logger.info(message.trim()) // Forward Morgan logs to Winston
  }
}));

// Body parsing middleware for handling JSON and URL-encoded data
app.use(express.json({ limit: '10mb' }));                    // Parse JSON bodies up to 10MB
app.use(express.urlencoded({ extended: true, limit: '10mb' })); // Parse URL-encoded forms

// Initialize Passport middleware for authentication
app.use(passport.initialize());

/**
 * API ROUTES CONFIGURATION
 */

// Health check endpoint for monitoring server status
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV
  });
});

// Register API route modules with specific base paths
app.use('/api/auth', authRoutes);     // Authentication endpoints: /api/auth/login, /api/auth/register
app.use('/api/users', userRoutes);    // User management endpoints: /api/users/:id, /api/users/profile
app.use('/api/courses', courseRoutes); // Course management endpoints: /api/courses, /api/courses/:id/enroll
app.use('/api/setup', setupRoutes);   // Development setup endpoints: /api/setup/seed-data

/**
 * STATIC FILE SERVING
 * Serve the React application in production, or provide helpful development info
 */
if (process.env.NODE_ENV === 'production') {
  // Serve static files from React build directory
  app.use(express.static(path.join(__dirname, '../client/build')));
  
  // Catch-all handler: send React app for any non-API routes (enables client-side routing)
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/build/index.html'));
  });
} else {
  // Development mode: provide helpful info at root
  app.get('/', (req, res) => {
    res.json({
      success: true,
      message: 'Student Registration API Server',
      mode: 'development',
      endpoints: {
        health: '/api/health',
        auth: '/api/auth',
        users: '/api/users',
        courses: '/api/courses',
        setup: '/api/setup'
      },
      note: 'Run the React client separately with: npm start (from client directory)'
    });
  });
}

/**
 * ERROR HANDLING
 * Applied after all routes to catch any unhandled requests or errors
 */

// 404 handler for unknown API routes
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Global error handler middleware (handles all application errors)
app.use(errorHandler);

/**
 * SERVER STARTUP AND LIFECYCLE MANAGEMENT
 */

// Determine port from environment variable or default to 5000
const PORT = process.env.PORT || 5000;

// Start the HTTP server and store reference for graceful shutdown
const server = app.listen(PORT, () => {
  logger.info(`Server running on port ${PORT} in ${process.env.NODE_ENV} mode`);
});

/**
 * GRACEFUL SHUTDOWN HANDLERS
 * These handlers ensure the server shuts down cleanly when receiving termination signals
 * This prevents data corruption and ensures ongoing requests are completed
 */

// Handle unhandled promise rejections (programming errors)
process.on('unhandledRejection', (err) => {
  logger.error(`Unhandled Promise Rejection: ${err.message}`);
  server.close(() => {
    process.exit(1);  // Exit with error code
  });
});

// Handle SIGTERM signal (common in production deployments like Docker/Kubernetes)
process.on('SIGTERM', () => {
  logger.info('SIGTERM received. Shutting down gracefully...');
  server.close(() => {
    logger.info('Process terminated');
  });
});

// Export the Express app for testing purposes
module.exports = app;