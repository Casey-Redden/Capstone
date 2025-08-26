const express = require('express');
const User = require('../models/User');
const Course = require('../models/Course');
const logger = require('../config/logger');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

// Temporary setup endpoint - should be removed in production
router.post('/promote-admin', asyncHandler(async (req, res) => {
  const { email } = req.body;
  
  if (!email) {
    return res.status(400).json({
      success: false,
      message: 'Email is required'
    });
  }

  const user = await User.findOne({ email: email.toLowerCase() });
  
  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    });
  }

  user.role = 'admin';
  await user.save();

  logger.info(`User ${email} promoted to admin`);

  res.json({
    success: true,
    message: 'User promoted to admin successfully',
    user: {
      id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role
    }
  });
}));

// Clear existing courses and create new sample courses
router.post('/create-courses', asyncHandler(async (req, res) => {
  // Clear existing courses first
  await Course.deleteMany({});
  logger.info('Cleared existing courses');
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
      year: 2024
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
      year: 2024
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
      year: 2024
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
      year: 2024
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
      year: 2024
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
      year: 2024
    },
    {
      courseCode: 'PLANT365',
      title: 'Conversational Botany with Houseplants',
      description: 'Develop meaningful relationships with your leafy companions. Learn proper plant etiquette, decode the subtle language of drooping leaves, and master the art of apologizing to your plants for forgetting to water them... again.',
      credits: 2,
      tuition: 800,
      instructor: 'Professor Fern Whisperer',
      schedule: {
        days: ['Wednesday'],
        startTime: '13:00',
        endTime: '15:00'
      },
      location: {
        building: 'Greenhouse of Secrets',
        room: 'The Talking Garden'
      },
      capacity: 15,
      prerequisites: [],
      semester: 'Fall',
      year: 2024
    },
    {
      courseCode: 'SNACK500',
      title: 'Advanced Midnight Snacking Strategies',
      description: 'Graduate-level course in the science of late-night food acquisition. Master stealth refrigerator raids, optimal cereal-to-milk ratios at 2 AM, and the delicate art of eating chips without waking your roommate.',
      credits: 4,
      tuition: 1500,
      instructor: 'Chef Midnight Munchies',
      schedule: {
        days: ['Tuesday', 'Thursday'],
        startTime: '23:00',
        endTime: '00:30'
      },
      location: {
        building: 'Kitchen Sciences Complex',
        room: 'The Pantry Laboratory'
      },
      capacity: 12,
      prerequisites: ['Basic Hunger Management'],
      semester: 'Fall',
      year: 2024
    }
  ];

  const createdCourses = [];
  for (const courseData of sampleCourses) {
    const course = new Course({
      ...courseData,
      isActive: true
    });
    await course.save();
    createdCourses.push(course);
    logger.info(`Created course: ${course.courseCode}`);
  }

  res.json({
    success: true,
    message: `Created ${createdCourses.length} courses`,
    courses: createdCourses
  });
}));

// Check database status
router.get('/status', asyncHandler(async (req, res) => {
  const userCount = await User.countDocuments();
  const courseCount = await Course.countDocuments();
  const activeCourseCount = await Course.countDocuments({ isActive: true });
  const adminCount = await User.countDocuments({ role: 'admin' });
  
  res.json({
    success: true,
    status: {
      users: userCount,
      courses: courseCount,
      activeCourses: activeCourseCount,
      admins: adminCount
    }
  });
}));

// Debug endpoint to list all courses (for troubleshooting)
router.get('/debug-courses', asyncHandler(async (req, res) => {
  const allCourses = await Course.find({}).select('courseCode title isActive');
  res.json({
    success: true,
    totalCourses: allCourses.length,
    courses: allCourses
  });
}));

// Debug endpoint to list all users (for troubleshooting login issues)
router.get('/debug-users', asyncHandler(async (req, res) => {
  const allUsers = await User.find({}).select('firstName lastName email role');
  res.json({
    success: true,
    totalUsers: allUsers.length,
    users: allUsers
  });
}));

// Create demo users and courses in one endpoint
router.post('/demo-data', asyncHandler(async (req, res) => {
  // Create demo users
  const demoUsers = [
    {
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@bigbrain.edu',
      password: 'Admin123!',
      role: 'admin'
    },
    {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@bigbrain.edu',
      password: 'student123',
      phone: '(555) 123-4567',
      dateOfBirth: new Date('1999-05-15'),
      address: {
        street: '123 University Ave',
        city: 'College Town',
        state: 'CA',
        zipCode: '90210'
      }
    }
  ];

  let userCount = 0;
  for (const userData of demoUsers) {
    const existing = await User.findOne({ email: userData.email });
    if (!existing) {
      const user = new User(userData);
      await user.save();
      userCount++;
      logger.info(`Created user: ${user.email} (${user.role})`);
    } else {
      logger.info(`User ${userData.email} already exists`);
    }
  }

  // Create sample courses
  const sampleCourses = [
    {
      courseCode: 'CS101',
      title: 'Introduction to Computer Science',
      description: 'Fundamental concepts of computer science including programming basics, algorithms, and problem-solving techniques.',
      credits: 3,
      tuition: 1200,
      instructor: 'Dr. Sarah Anderson',
      schedule: {
        days: ['Monday', 'Wednesday', 'Friday'],
        startTime: '09:00',
        endTime: '10:30'
      },
      location: {
        building: 'Computer Science Building',
        room: '101'
      },
      capacity: 30,
      prerequisites: [],
      semester: 'Fall',
      year: 2024
    },
    {
      courseCode: 'MATH150',
      title: 'Calculus I',
      description: 'Introduction to differential and integral calculus with applications to physical and social sciences.',
      credits: 4,
      tuition: 1400,
      instructor: 'Prof. Michael Chen',
      schedule: {
        days: ['Tuesday', 'Thursday'],
        startTime: '11:00',
        endTime: '12:30'
      },
      location: {
        building: 'Mathematics Hall',
        room: '205'
      },
      capacity: 25,
      prerequisites: [],
      semester: 'Fall',
      year: 2024
    }
  ];

  let createdCourseCount = 0;
  for (const courseData of sampleCourses) {
    const existing = await Course.findOne({ courseCode: courseData.courseCode });
    if (!existing) {
      const course = new Course(courseData);
      await course.save();
      createdCourseCount++;
      logger.info(`Created course: ${course.courseCode}`);
    }
  }

  res.json({
    success: true,
    message: 'Demo data created successfully',
    created: {
      users: userCount,
      courses: createdCourseCount
    }
  });
}));

module.exports = router;