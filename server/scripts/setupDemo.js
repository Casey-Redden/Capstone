require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const mongoose = require('mongoose');
const { connectDB } = require('../config/database');

async function setupDemo() {
  try {
    await connectDB();
    console.log('Connected to MongoDB');

    const User = require('../models/User');
    const Course = require('../models/Course');

    // Create demo users
    const demoUsers = [
      {
        firstName: 'Admin',
        lastName: 'User',
        email: 'admin@university.edu',
        password: 'Admin123!',
        role: 'admin'
      },
      {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@student.edu',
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
        console.log(`✅ Created user: ${user.email} (${user.role})`);
      } else {
        console.log(`⚠️  User ${userData.email} already exists`);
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
      },
      {
        courseCode: 'ENG200',
        title: 'Advanced Composition',
        description: 'Development of advanced writing skills through analysis of various forms of discourse and extensive practice.',
        credits: 3,
        tuition: 1100,
        instructor: 'Dr. Lisa Rodriguez',
        schedule: {
          days: ['Monday', 'Wednesday'],
          startTime: '14:00',
          endTime: '15:30'
        },
        location: {
          building: 'Liberal Arts Building',
          room: '302'
        },
        capacity: 20,
        prerequisites: [],
        semester: 'Fall',
        year: 2024
      },
      {
        courseCode: 'BIO101',
        title: 'Introduction to Biology',
        description: 'Basic principles of biology including cell structure, genetics, evolution, and ecology.',
        credits: 3,
        tuition: 1300,
        instructor: 'Dr. Amanda Taylor',
        schedule: {
          days: ['Tuesday', 'Thursday'],
          startTime: '09:30',
          endTime: '11:00'
        },
        location: {
          building: 'Biology Building',
          room: '120'
        },
        capacity: 32,
        prerequisites: [],
        semester: 'Fall',
        year: 2024
      }
    ];

    let createdCount = 0;
    for (const courseData of sampleCourses) {
      const existing = await Course.findOne({ courseCode: courseData.courseCode });
      if (!existing) {
        const course = new Course(courseData);
        await course.save();
        createdCount++;
        console.log(`✅ Created course: ${course.courseCode}`);
      } else {
        console.log(`⚠️  Course ${courseData.courseCode} already exists`);
      }
    }

    console.log(`\n🎉 Demo setup complete!`);
    console.log(`👥 Created ${userCount} users`);
    console.log(`📚 Created ${createdCount} courses`);
    console.log(`\n👥 Demo Accounts:`);
    console.log(`👨‍💼 Admin: admin@university.edu / Admin123!`);
    console.log(`👨‍🎓 Student: john.doe@student.edu / student123`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Setup failed:', error.message);
    process.exit(1);
  }
}

setupDemo();