require('dotenv').config({ path: '../../.env' });
const mongoose = require('mongoose');
const User = require('../models/User');
const Course = require('../models/Course');
const logger = require('../config/logger');

const { connectDB } = require('../config/database');

const seedUsers = async () => {
  try {
    await User.deleteMany({});
    logger.info('Cleared existing users');

    const users = [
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
      },
      {
        firstName: 'Jane',
        lastName: 'Smith',
        email: 'jane.smith@student.edu',
        password: 'student123',
        phone: '(555) 234-5678',
        dateOfBirth: new Date('2000-08-22'),
        address: {
          street: '456 Campus Dr',
          city: 'College Town',
          state: 'CA',
          zipCode: '90210'
        }
      },
      {
        firstName: 'Mike',
        lastName: 'Johnson',
        email: 'mike.johnson@student.edu',
        password: 'student123',
        phone: '(555) 345-6789',
        dateOfBirth: new Date('1998-12-03'),
        address: {
          street: '789 Scholar St',
          city: 'College Town',
          state: 'CA',
          zipCode: '90210'
        }
      },
      {
        firstName: 'Emily',
        lastName: 'Davis',
        email: 'emily.davis@student.edu',
        password: 'student123',
        phone: '(555) 456-7890',
        dateOfBirth: new Date('2001-03-18'),
        address: {
          street: '321 Academic Way',
          city: 'College Town',
          state: 'CA',
          zipCode: '90210'
        }
      },
      {
        firstName: 'Alex',
        lastName: 'Wilson',
        email: 'alex.wilson@student.edu',
        password: 'student123',
        phone: '(555) 567-8901',
        dateOfBirth: new Date('1999-11-07'),
        address: {
          street: '654 Learning Ln',
          city: 'College Town',
          state: 'CA',
          zipCode: '90210'
        }
      }
    ];

    const createdUsers = [];
    for (const userData of users) {
      const user = new User(userData);
      await user.save();
      createdUsers.push(user);
      logger.info(`Created user: ${user.email}`);
    }

    return createdUsers;
  } catch (error) {
    logger.error('Error seeding users:', error);
    throw error;
  }
};

const seedCourses = async () => {
  try {
    await Course.deleteMany({});
    logger.info('Cleared existing courses');

    const courses = [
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
        courseCode: 'PHYS201',
        title: 'General Physics I',
        description: 'Mechanics, heat, and sound. Emphasis on conceptual understanding and problem-solving skills.',
        credits: 4,
        tuition: 1500,
        instructor: 'Dr. Robert Kim',
        schedule: {
          days: ['Monday', 'Wednesday', 'Friday'],
          startTime: '10:00',
          endTime: '11:30'
        },
        location: {
          building: 'Science Center',
          room: '150'
        },
        capacity: 28,
        prerequisites: ['MATH150'],
        semester: 'Spring',
        year: 2025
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
      },
      {
        courseCode: 'HIST105',
        title: 'World History',
        description: 'Survey of world civilizations from ancient times to the present, emphasizing cultural and social developments.',
        credits: 3,
        tuition: 1000,
        instructor: 'Prof. David Martinez',
        schedule: {
          days: ['Monday', 'Wednesday', 'Friday'],
          startTime: '13:00',
          endTime: '14:00'
        },
        location: {
          building: 'Humanities Building',
          room: '210'
        },
        capacity: 35,
        prerequisites: [],
        semester: 'Fall',
        year: 2024
      },
      {
        courseCode: 'CHEM110',
        title: 'General Chemistry',
        description: 'Fundamental principles of chemistry including atomic structure, bonding, and basic reactions.',
        credits: 4,
        tuition: 1450,
        instructor: 'Dr. Jennifer Lee',
        schedule: {
          days: ['Tuesday', 'Thursday'],
          startTime: '08:00',
          endTime: '09:30'
        },
        location: {
          building: 'Chemistry Lab',
          room: '105'
        },
        capacity: 24,
        prerequisites: [],
        semester: 'Spring',
        year: 2025
      },
      {
        courseCode: 'ART101',
        title: 'Introduction to Fine Arts',
        description: 'Survey of visual arts including painting, sculpture, and architecture from various periods and cultures.',
        credits: 3,
        tuition: 1150,
        instructor: 'Prof. Maria Gonzalez',
        schedule: {
          days: ['Monday', 'Wednesday'],
          startTime: '15:00',
          endTime: '17:00'
        },
        location: {
          building: 'Art Studio',
          room: '201'
        },
        capacity: 18,
        prerequisites: [],
        semester: 'Fall',
        year: 2024
      },
      {
        courseCode: 'PSYC200',
        title: 'Introduction to Psychology',
        description: 'Overview of psychological principles including learning, memory, personality, and social behavior.',
        credits: 3,
        tuition: 1250,
        instructor: 'Dr. Kevin Brown',
        schedule: {
          days: ['Tuesday', 'Thursday'],
          startTime: '13:00',
          endTime: '14:30'
        },
        location: {
          building: 'Social Sciences Building',
          room: '308'
        },
        capacity: 30,
        prerequisites: [],
        semester: 'Spring',
        year: 2025
      },
      {
        courseCode: 'CS201',
        title: 'Data Structures and Algorithms',
        description: 'Advanced programming concepts including data structures, algorithm analysis, and software design patterns.',
        credits: 4,
        tuition: 1400,
        instructor: 'Dr. Sarah Anderson',
        schedule: {
          days: ['Monday', 'Wednesday', 'Friday'],
          startTime: '11:00',
          endTime: '12:30'
        },
        location: {
          building: 'Computer Science Building',
          room: '201'
        },
        capacity: 25,
        prerequisites: ['CS101'],
        semester: 'Spring',
        year: 2025
      }
    ];

    const createdCourses = [];
    for (const courseData of courses) {
      const course = new Course(courseData);
      await course.save();
      createdCourses.push(course);
      logger.info(`Created course: ${course.courseCode}`);
    }

    return createdCourses;
  } catch (error) {
    logger.error('Error seeding courses:', error);
    throw error;
  }
};

const enrollStudentsInCourses = async (users, courses) => {
  try {
    const students = users.filter(user => user.role === 'student');
    
    // Enroll students in random courses
    for (const student of students) {
      const numCourses = Math.floor(Math.random() * 4) + 1; // 1-4 courses
      const shuffledCourses = courses.sort(() => 0.5 - Math.random());
      const selectedCourses = shuffledCourses.slice(0, numCourses);

      for (const course of selectedCourses) {
        if (course.enrolledStudents.length < course.capacity) {
          student.enrolledCourses.push(course._id);
          course.enrolledStudents.push(student._id);
          
          await student.save();
          await course.save();
          
          logger.info(`Enrolled ${student.email} in ${course.courseCode}`);
        }
      }
    }
  } catch (error) {
    logger.error('Error enrolling students:', error);
    throw error;
  }
};

const seedDatabase = async () => {
  try {
    await connectDB();
    
    logger.info('Starting database seeding...');
    
    const users = await seedUsers();
    const courses = await seedCourses();
    await enrollStudentsInCourses(users, courses);
    
    logger.info('Database seeding completed successfully!');
    logger.info(`Created ${users.length} users and ${courses.length} courses`);
    
    process.exit(0);
  } catch (error) {
    logger.error('Error seeding database:', error);
    process.exit(1);
  }
};

// Run the seeding
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase };