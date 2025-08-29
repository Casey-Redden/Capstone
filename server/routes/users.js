const express = require('express');
const User = require('../models/User');
const Course = require('../models/Course');
const logger = require('../config/logger');
const { authenticateJWT, requireAdmin, requireSelfOrAdmin } = require('../middleware/auth');
const { validate, userUpdateSchema } = require('../middleware/validation');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

// CREATE USER - Admin only
router.post('/', authenticateJWT, requireAdmin, asyncHandler(async (req, res) => {
  const { firstName, lastName, email, password, role, phone, dateOfBirth, address } = req.body;

  // Check for existing user
  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    logger.warn(`Admin ${req.user.email} attempted to create user with existing email: ${email}`);
    return res.status(400).json({
      success: false,
      error: 'User with this email already exists'
    });
  }

  // Create new user
  const user = new User({
    firstName,
    lastName,
    email: email.toLowerCase(),
    password,
    role: role || 'student',
    phone,
    dateOfBirth,
    address
  });

  await user.save();

  logger.info(`Admin ${req.user.email} created new user: ${user.email} (${user.role})`);

  res.status(201).json({
    success: true,
    message: 'User created successfully',
    user: {
      _id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      phone: user.phone,
      dateOfBirth: user.dateOfBirth,
      address: user.address,
      isActive: user.isActive,
      createdAt: user.createdAt
    }
  });
}));

router.get('/', authenticateJWT, requireAdmin, asyncHandler(async (req, res) => {
  const { search, role, page = 1, limit = 10 } = req.query;
  
  let query = {};
  
  if (search) {
    query.$or = [
      { firstName: { $regex: search, $options: 'i' } },
      { lastName: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { studentId: { $regex: search, $options: 'i' } }
    ];
  }
  
  if (role) {
    query.role = role;
  }

  const users = await User.find(query)
    .select('-password')
    .populate('enrolledCourses', 'courseCode title credits tuition')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await User.countDocuments(query);

  logger.info(`Admin ${req.user.email} retrieved users list`);

  res.json({
    success: true,
    users,
    pagination: {
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      total
    }
  });
}));

router.get('/:userId', authenticateJWT, requireSelfOrAdmin, asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.userId)
    .select('-password')
    .populate('enrolledCourses');

  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    });
  }

  const totalTuition = await user.calculateTotalTuition();
  const totalCredits = await user.calculateTotalCredits();

  res.json({
    success: true,
    user: {
      ...user.toObject(),
      totalTuition,
      totalCredits
    }
  });
}));

router.put('/:userId', authenticateJWT, requireSelfOrAdmin, validate(userUpdateSchema), asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.userId);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    });
  }

  const allowedUpdates = ['firstName', 'lastName', 'phone', 'dateOfBirth', 'address'];
  const updates = {};

  allowedUpdates.forEach(field => {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  });

  if (req.user.role === 'admin') {
    if (req.body.isActive !== undefined) {
      updates.isActive = req.body.isActive;
    }
    if (req.body.role !== undefined) {
      updates.role = req.body.role;
    }
  }

  const updatedUser = await User.findByIdAndUpdate(
    req.params.userId,
    updates,
    { new: true, runValidators: true }
  ).select('-password').populate('enrolledCourses');

  logger.info(`User ${req.user.email} updated profile for user ${updatedUser.email}`);

  res.json({
    success: true,
    message: 'User updated successfully',
    user: updatedUser
  });
}));

router.delete('/:userId', authenticateJWT, requireAdmin, asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.userId);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    });
  }

  if (user.enrolledCourses.length > 0) {
    await Course.updateMany(
      { _id: { $in: user.enrolledCourses } },
      { $pull: { enrolledStudents: user._id } }
    );
  }

  await User.findByIdAndDelete(req.params.userId);

  logger.info(`Admin ${req.user.email} deleted user ${user.email}`);

  res.json({
    success: true,
    message: 'User deleted successfully'
  });
}));

router.post('/:userId/enroll/:courseId', authenticateJWT, requireAdmin, asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.userId);
  const course = await Course.findById(req.params.courseId);

  if (!user || !course) {
    return res.status(404).json({
      success: false,
      message: 'User or course not found'
    });
  }

  if (user.role !== 'student') {
    return res.status(400).json({
      success: false,
      message: 'Only students can be enrolled in courses'
    });
  }

  if (user.enrolledCourses.includes(course._id)) {
    return res.status(400).json({
      success: false,
      message: 'Student is already enrolled in this course'
    });
  }

  if (course.isFull) {
    return res.status(400).json({
      success: false,
      message: 'Course is full'
    });
  }

  user.enrolledCourses.push(course._id);
  course.enrolledStudents.push(user._id);

  await Promise.all([user.save(), course.save()]);

  logger.info(`Admin ${req.user.email} enrolled student ${user.email} in course ${course.courseCode}`);

  res.json({
    success: true,
    message: 'Student enrolled successfully'
  });
}));

router.delete('/:userId/enroll/:courseId', authenticateJWT, requireAdmin, asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.userId);
  const course = await Course.findById(req.params.courseId);

  if (!user || !course) {
    return res.status(404).json({
      success: false,
      message: 'User or course not found'
    });
  }

  if (!user.enrolledCourses.includes(course._id)) {
    return res.status(400).json({
      success: false,
      message: 'Student is not enrolled in this course'
    });
  }

  user.enrolledCourses.pull(course._id);
  course.enrolledStudents.pull(user._id);

  await Promise.all([user.save(), course.save()]);

  logger.info(`Admin ${req.user.email} unenrolled student ${user.email} from course ${course.courseCode}`);

  res.json({
    success: true,
    message: 'Student unenrolled successfully'
  });
}));

module.exports = router;