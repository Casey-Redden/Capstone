/**
 * DATABASE CONFIGURATION MODULE
 * 
 * This file handles all database-related operations for the Big Brain University app.
 * Key Learning Concepts:
 * - MongoDB connection management using Mongoose ODM (Object Document Mapping)
 * - Fallback database strategies (local MongoDB vs. in-memory MongoDB for development)
 * - Database seeding (automatically populating initial data)
 * - Error handling and logging in database operations
 * 
 * For Students: This is a great example of how to structure database connections
 * in a Node.js application with proper error handling and fallback mechanisms.
 */

// Import required dependencies
const mongoose = require('mongoose'); // MongoDB ODM - makes working with MongoDB easier
const logger = require('./logger');   // Custom logging utility for tracking database events

// Global variable to store MongoDB Memory Server instance (used for development/testing)
let mongoServer = null;

/**
 * DEMO DATA SEEDING FUNCTION
 * 
 * This function automatically creates demo users and courses when the app starts.
 * Learning Concepts:
 * - Database seeding patterns
 * - Upsert operations (update if exists, create if not)
 * - Data migration strategies
 * - Async/await error handling
 * 
 * For Students: This shows how to populate your database with initial data
 * that's needed for your application to work properly.
 */
const seedDemoData = async () => {
  try {
    // Import our data models (these define the structure of our data)
    const User = require('../models/User');     // User model for authentication
    const Course = require('../models/Course'); // Course model for course catalog

    // Check if we already have users in the database
    // countDocuments() returns the number of documents in the collection
    const existingUsers = await User.countDocuments();
    if (existingUsers > 0) {
      logger.info('Demo users exist, checking for updates...');
    }

    /**
     * DEMO USER DATA DEFINITION
     * 
     * For Students: This array contains the initial users that will be created
     * in your database. Notice how we define different user roles (admin vs student)
     * and different fields for each user type.
     */
    const demoUsers = [
      {
        // Admin user - has special privileges to manage the system
        firstName: 'Admin',
        lastName: 'User',
        email: 'admin@bigbrain.edu',
        password: 'Admin123!',        // Note: This will be hashed by the User model
        role: 'admin'                 // Role determines what the user can access
      },
      {
        // Regular student user - can enroll in courses and view their profile
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@bigbrain.edu',
        password: 'student123',       // Note: This will be hashed by the User model
        phone: '(555) 123-4567',      // Additional student fields
        dateOfBirth: new Date('1999-05-15'),
        address: {                    // Nested object for address information
          street: '123 University Ave',
          city: 'College Town',
          state: 'CA',
          zipCode: '90210'
        }
        // Note: role defaults to 'student' if not specified (see User model)
      }
    ];

    /**
     * USER CREATION/UPDATE LOOP
     * 
     * For Students: This loop demonstrates the "upsert" pattern - update if exists, create if not.
     * This is a common pattern in database operations when you want to ensure data exists.
     */
    for (const userData of demoUsers) {
      // Handle email migration from old domain to new domain
      // This allows users with old email addresses to be updated to new ones
      const oldEmail = userData.email === 'admin@bigbrain.edu' ? 'admin@university.edu' : 'john.doe@student.edu';
      
      // Search for existing user with either the new email OR the old email
      // $or is a MongoDB operator that allows multiple conditions (like SQL OR)
      let existingUser = await User.findOne({ 
        $or: [
          { email: userData.email },    // Check for new email
          { email: oldEmail }           // Check for old email (migration support)
        ]
      });
      
      if (existingUser) {
        // UPDATE EXISTING USER
        // Object.assign() copies all properties from userData to existingUser
        // This is a JavaScript way to update an object with new values
        Object.assign(existingUser, userData);
        await existingUser.save();     // Save changes to database
        logger.info(`Updated demo user: ${existingUser.email} (${existingUser.role})`);
      } else {
        // CREATE NEW USER
        // new User() creates a new instance of the User model with the provided data
        const user = new User(userData);
        await user.save();             // Save new user to database
        logger.info(`Created demo user: ${user.email} (${user.role})`);
      }
    }

    // Create fun/silly courses
    const sampleCourses = [
      {
        courseCode: 'SOCK101',
        title: 'Advanced Sock Pairing Theory',
        description: 'A comprehensive study of sock matching algorithms, including the mystical forces that make socks disappear in the dryer. Students will master the ancient art of finding matching pairs and understanding why one sock always goes missing.',
        credits: 3,
        tuition: 1200,
        instructor: 'Prof. Mismatched McGillicuddy',
        schedule: {
          days: ['Monday', 'Wednesday', 'Friday'],
          startTime: '09:00',
          endTime: '10:30'
        },
        location: {
          building: 'Laundromat Sciences Building',
          room: 'Dryer 3'
        },
        capacity: 30,
        prerequisites: [],
        semester: 'Fall',
        year: 2024,
        isActive: true
      },
      {
        courseCode: 'DUCK420',
        title: 'Rubber Duck Debugging Psychology',
        description: 'Deep dive into the psychological relationship between programmers and their rubber duck companions. Learn why explaining code to an inanimate waterfowl actually works and how to choose the perfect duck for your debugging needs.',
        credits: 4,
        tuition: 1400,
        instructor: 'Dr. Quackers O\'Debug',
        schedule: {
          days: ['Tuesday', 'Thursday'],
          startTime: '11:00',
          endTime: '12:30'
        },
        location: {
          building: 'Pond Computing Center',
          room: 'Bathtub Lab'
        },
        capacity: 25,
        prerequisites: [],
        semester: 'Fall',
        year: 2024,
        isActive: true
      },
      {
        courseCode: 'CAT301',
        title: 'Internet Cat Video Analysis',
        description: 'Critical examination of viral cat videos and their impact on human productivity. Students will analyze the sociological implications of cats knocking things off tables and develop theories on why humans find this endlessly entertaining.',
        credits: 3,
        tuition: 1100,
        instructor: 'Professor Whiskers McFluffington',
        schedule: {
          days: ['Monday', 'Wednesday'],
          startTime: '14:00',
          endTime: '15:30'
        },
        location: {
          building: 'Feline Studies Institute',
          room: 'The Catnip Lounge'
        },
        capacity: 20,
        prerequisites: [],
        semester: 'Fall',
        year: 2024,
        isActive: true
      },
      {
        courseCode: 'PIZZA203',
        title: 'The Physics of Pizza Delivery',
        description: 'Mathematical modeling of optimal pizza delivery routes, thermal dynamics of cheese cooling, and the mysterious forces that make pizza arrive exactly when you step in the shower. Includes lab work with actual pizza consumption.',
        credits: 3,
        tuition: 1300,
        instructor: 'Dr. Pepperoni Slice',
        schedule: {
          days: ['Tuesday', 'Thursday'],
          startTime: '17:00',
          endTime: '18:30'
        },
        location: {
          building: 'Culinary Physics Lab',
          room: 'The Oven Observatory'
        },
        capacity: 32,
        prerequisites: [],
        semester: 'Fall',
        year: 2024,
        isActive: true
      },
      {
        courseCode: 'PROC199',
        title: 'Professional Procrastination Techniques',
        description: 'Master the art of productive procrastination! Learn advanced techniques for avoiding work while still feeling accomplished. Topics include organized desk cleaning, Wikipedia rabbit holes, and the psychology of "I\'ll do it tomorrow."',
        credits: 2,
        tuition: 900,
        instructor: 'Prof. Later McTomorrow',
        schedule: {
          days: ['Friday'],
          startTime: '15:00',
          endTime: '17:00'
        },
        location: {
          building: 'Procrastination Palace',
          room: 'Eventually Hall'
        },
        capacity: 50,
        prerequisites: [],
        semester: 'Fall',
        year: 2024,
        isActive: true
      },
      {
        courseCode: 'WIFI404',
        title: 'WiFi Password Archaeology',
        description: 'Excavate the lost passwords of ancient routers and decode the hieroglyphics of network names. Students will learn to decipher passwords like "password123" and understand why every coffee shop WiFi is named "FreeWiFi_NotAVirus."',
        credits: 3,
        tuition: 1150,
        instructor: 'Dr. Signal Strength',
        schedule: {
          days: ['Monday', 'Friday'],
          startTime: '10:00',
          endTime: '11:30'
        },
        location: {
          building: 'Connection Lost Building',
          room: 'Router Graveyard'
        },
        capacity: 28,
        prerequisites: [],
        semester: 'Fall',
        year: 2024,
        isActive: true
      }
    ];

    for (const courseData of sampleCourses) {
      const course = new Course(courseData);
      await course.save();
      logger.info(`Created demo course: ${course.courseCode}`);
    }

    logger.info('Demo data seeded successfully');
  } catch (error) {
    logger.error(`Error seeding demo data: ${error.message}`);
  }
};

const connectDB = async () => {
  try {
    let mongoUri = process.env.MONGODB_URI;

    // Try to connect to local MongoDB first
    try {
      const conn = await mongoose.connect(mongoUri, {
        serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
      });

      logger.info(`MongoDB Connected: ${conn.connection.host}`);
      
      // Seed demo data after successful connection
      await seedDemoData();
      return;
    } catch (localError) {
      logger.warn(`Local MongoDB not available: ${localError.message}`);
      
      // Fall back to MongoDB Memory Server for development
      if (process.env.NODE_ENV === 'development') {
        try {
          const { MongoMemoryServer } = require('mongodb-memory-server');
          
          logger.info('Starting MongoDB Memory Server...');
          mongoServer = await MongoMemoryServer.create({
            instance: {
              port: 27018, // Use different port to avoid conflicts
              dbName: 'student_registration',
              storageEngine: 'wiredTiger'
            },
            binary: {
              version: '4.4.18'
            }
          });
          
          mongoUri = mongoServer.getUri();
          logger.info('MongoDB Memory Server started');
          
          const conn = await mongoose.connect(mongoUri);

          logger.info(`MongoDB Memory Server Connected: ${conn.connection.host}`);
          
          // Seed demo data after successful connection
          await seedDemoData();
          return;
        } catch (memoryError) {
          logger.error(`MongoDB Memory Server failed: ${memoryError.message}`);
          throw memoryError;
        }
      } else {
        throw localError;
      }
    }
  } catch (error) {
    logger.error(`Error connecting to database: ${error.message}`);
    logger.info('Please install MongoDB locally or configure a cloud MongoDB connection');
    process.exit(1);
  }
};

const disconnectDB = async () => {
  try {
    await mongoose.connection.close();
    if (mongoServer) {
      await mongoServer.stop();
      logger.info('MongoDB Memory Server stopped');
    }
  } catch (error) {
    logger.error(`Error disconnecting from database: ${error.message}`);
  }
};

module.exports = { connectDB, disconnectDB };