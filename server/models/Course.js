/**
 * COURSE MODEL - MongoDB Schema for Course Management
 * 
 * This model defines the structure and validation rules for courses in Big Brain University.
 * 
 * Key Learning Concepts for Web Development Students:
 * - Mongoose schema definition and data types
 * - Input validation and custom validators
 * - Schema options (unique, required, trim, etc.)
 * - Nested objects and embedded documents
 * - Regular expressions for data validation
 * - Enum validation for restricted values
 * - Min/max constraints for numbers
 * 
 * For Students: This shows how to create robust data models with comprehensive
 * validation that ensures data integrity at the database level.
 */

const mongoose = require('mongoose');

/**
 * COURSE SCHEMA DEFINITION
 * 
 * This schema defines the structure of course documents in MongoDB.
 * Each field includes validation rules to ensure data quality.
 */
const courseSchema = new mongoose.Schema({
  // COURSE IDENTIFIER - Must be unique across all courses
  courseCode: {
    type: String,
    required: [true, 'Course code is required'],  // First element is requirement, second is error message
    unique: true,                                  // Enforces uniqueness in database (creates index)
    uppercase: true,                               // Automatically converts to uppercase
    validate: {                                    // Custom validation function
      validator: function(v) {
        // Regular expression: 2-4 letters followed by 3-4 digits (e.g., CS101, MATH1050)
        return /^[A-Z]{2,4}\d{3,4}$/.test(v);
      },
      message: 'Course code must be like CS101 or MATH1050'
    }
  },
  
  // COURSE BASIC INFORMATION
  title: {
    type: String,
    required: [true, 'Course title is required'],
    trim: true,                                    // Removes leading/trailing whitespace
    maxlength: [100, 'Course title cannot exceed 100 characters']
  },
  
  description: {
    type: String,
    required: [true, 'Course description is required'],
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  
  // ACADEMIC INFORMATION
  credits: {
    type: Number,
    required: [true, 'Credit hours are required'],
    min: [1, 'Credits must be at least 1'],        // Minimum value validation
    max: [6, 'Credits cannot exceed 6']            // Maximum value validation
  },
  
  // FINANCIAL INFORMATION
  tuition: {
    type: Number,
    required: [true, 'Tuition amount is required'],
    min: [0, 'Tuition cannot be negative']         // Prevent negative costs
  },
  
  // INSTRUCTOR INFORMATION
  instructor: {
    type: String,
    required: [true, 'Instructor name is required'],
    trim: true                                     // Clean up whitespace
  },
  schedule: {
    days: {
      type: [String],
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      required: true
    },
    startTime: {
      type: String,
      required: true,
      match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Start time must be in HH:MM format']
    },
    endTime: {
      type: String,
      required: true,
      match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'End time must be in HH:MM format']
    }
  },
  location: {
    building: {
      type: String,
      required: true
    },
    room: {
      type: String,
      required: true
    }
  },
  capacity: {
    type: Number,
    required: [true, 'Course capacity is required'],
    min: [1, 'Capacity must be at least 1']
  },
  enrolledStudents: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  prerequisites: [{
    type: String,
    uppercase: true
  }],
  semester: {
    type: String,
    required: true,
    enum: ['Fall', 'Spring', 'Summer']
  },
  year: {
    type: Number,
    required: true,
    min: [2024, 'Year must be 2024 or later']
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

courseSchema.virtual('availableSpots').get(function() {
  return this.capacity - this.enrolledStudents.length;
});

courseSchema.virtual('isFull').get(function() {
  return this.enrolledStudents.length >= this.capacity;
});

courseSchema.methods.canEnroll = function(studentId) {
  return !this.isFull && !this.enrolledStudents.includes(studentId);
};

courseSchema.set('toJSON', { virtuals: true });
courseSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Course', courseSchema);