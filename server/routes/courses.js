const express = require('express');
const Course = require('../models/Course');
const User = require('../models/User');
const logger = require('../config/logger');
const { authenticateJWT, requireAdmin, requireStudent } = require('../middleware/auth');
const { validate, courseSchema } = require('../middleware/validation');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.get('/', authenticateJWT, asyncHandler(async (req, res) => {
  const { search, semester, instructor, page = 1, limit = 10, available } = req.query;
  
  let query = { isActive: true };
  
  if (search) {
    query.$or = [
      { courseCode: { $regex: search, $options: 'i' } },
      { title: { $regex: search, $options: 'i' } },
      { instructor: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } }
    ];
  }
  
  if (semester) {
    query.semester = semester;
  }
  
  if (instructor) {
    query.instructor = { $regex: instructor, $options: 'i' };
  }

  let courses = await Course.find(query)
    .populate('enrolledStudents', 'firstName lastName email studentId')
    .sort({ courseCode: 1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  if (available === 'true') {
    courses = courses.filter(course => !course.isFull);
  }

  const total = await Course.countDocuments(query);

  logger.info(`User ${req.user.email} retrieved ${courses.length} courses out of ${total} total`);
  
  // Debug logging
  if (courses.length === 0) {
    const allCourses = await Course.find({});
    logger.info(`Debug: Found ${allCourses.length} total courses in database`);
    logger.info(`Debug: Query used:`, JSON.stringify(query));
  }

  res.json({
    success: true,
    courses,
    pagination: {
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      total
    }
  });
}));

router.get('/:courseId', authenticateJWT, asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.courseId)
    .populate('enrolledStudents', 'firstName lastName email studentId');

  if (!course) {
    return res.status(404).json({
      success: false,
      message: 'Course not found'
    });
  }

  res.json({
    success: true,
    course
  });
}));

router.post('/', authenticateJWT, requireAdmin, validate(courseSchema), asyncHandler(async (req, res) => {
  const existingCourse = await Course.findOne({ courseCode: req.body.courseCode.toUpperCase() });
  
  if (existingCourse) {
    return res.status(400).json({
      success: false,
      message: 'Course with this code already exists'
    });
  }

  const course = new Course({
    ...req.body,
    courseCode: req.body.courseCode.toUpperCase()
  });

  await course.save();

  logger.info(`Admin ${req.user.email} created new course: ${course.courseCode}`);

  res.status(201).json({
    success: true,
    message: 'Course created successfully',
    course
  });
}));

router.put('/:courseId', authenticateJWT, requireAdmin, validate(courseSchema), asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.courseId);

  if (!course) {
    return res.status(404).json({
      success: false,
      message: 'Course not found'
    });
  }

  if (req.body.courseCode && req.body.courseCode !== course.courseCode) {
    const existingCourse = await Course.findOne({ 
      courseCode: req.body.courseCode.toUpperCase(),
      _id: { $ne: course._id }
    });
    
    if (existingCourse) {
      return res.status(400).json({
        success: false,
        message: 'Course with this code already exists'
      });
    }
  }

  const updatedCourse = await Course.findByIdAndUpdate(
    req.params.courseId,
    {
      ...req.body,
      courseCode: req.body.courseCode?.toUpperCase()
    },
    { new: true, runValidators: true }
  ).populate('enrolledStudents', 'firstName lastName email studentId');

  logger.info(`Admin ${req.user.email} updated course: ${updatedCourse.courseCode}`);

  res.json({
    success: true,
    message: 'Course updated successfully',
    course: updatedCourse
  });
}));

router.delete('/:courseId', authenticateJWT, requireAdmin, asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.courseId);

  if (!course) {
    return res.status(404).json({
      success: false,
      message: 'Course not found'
    });
  }

  if (course.enrolledStudents.length > 0) {
    await User.updateMany(
      { _id: { $in: course.enrolledStudents } },
      { $pull: { enrolledCourses: course._id } }
    );
  }

  await Course.findByIdAndDelete(req.params.courseId);

  logger.info(`Admin ${req.user.email} deleted course: ${course.courseCode}`);

  res.json({
    success: true,
    message: 'Course deleted successfully'
  });
}));

router.post('/:courseId/enroll', authenticateJWT, requireStudent, asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.courseId);

  if (!course) {
    return res.status(404).json({
      success: false,
      message: 'Course not found'
    });
  }

  if (!course.isActive) {
    return res.status(400).json({
      success: false,
      message: 'Course is not available for enrollment'
    });
  }

  const user = await User.findById(req.user._id);

  if (user.enrolledCourses.includes(course._id)) {
    return res.status(400).json({
      success: false,
      message: 'You are already enrolled in this course'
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

  logger.info(`Student ${user.email} enrolled in course ${course.courseCode}`);

  res.json({
    success: true,
    message: 'Successfully enrolled in course'
  });
}));

router.delete('/:courseId/enroll', authenticateJWT, requireStudent, asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.courseId);

  if (!course) {
    return res.status(404).json({
      success: false,
      message: 'Course not found'
    });
  }

  const user = await User.findById(req.user._id);

  if (!user.enrolledCourses.includes(course._id)) {
    return res.status(400).json({
      success: false,
      message: 'You are not enrolled in this course'
    });
  }

  user.enrolledCourses.pull(course._id);
  course.enrolledStudents.pull(user._id);

  await Promise.all([user.save(), course.save()]);

  logger.info(`Student ${user.email} unenrolled from course ${course.courseCode}`);

  res.json({
    success: true,
    message: 'Successfully unenrolled from course'
  });
}));

module.exports = router;