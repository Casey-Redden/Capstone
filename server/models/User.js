/**
 * User Model - MongoDB Schema and Authentication Methods
 * 
 * This model defines the user data structure and provides authentication functionality.
 * It handles:
 * - User data validation and constraints
 * - Password hashing and comparison
 * - Student ID generation for role-based functionality
 * - Course enrollment relationships
 * - Financial calculations (tuition, credits)
 * 
 * The model integrates with Mongoose for MongoDB operations and includes
 * comprehensive validation, security features, and business logic methods.
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs'); // For secure password hashing

/**
 * User Schema Definition
 * 
 * Defines the structure, validation rules, and constraints for user documents.
 * Includes both required fields for registration and optional profile information.
 */
const userSchema = new mongoose.Schema({
  // Required personal information for all users
  firstName: {
    type: String,
    required: [true, 'First name is required'],
    trim: true,                                        // Remove whitespace
    maxlength: [50, 'First name cannot exceed 50 characters']
  },
  lastName: {
    type: String,
    required: [true, 'Last name is required'],
    trim: true,
    maxlength: [50, 'Last name cannot exceed 50 characters']
  },
  
  // Email serves as unique identifier for authentication
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,                                      // Enforce uniqueness across all users
    lowercase: true,                                   // Always store in lowercase
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  
  // Password field - will be hashed before storage
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters']
    // Note: Passwords are hashed via pre-save middleware below
  },
  
  // Unique student identifier - auto-generated for students
  studentId: {
    type: String,
    unique: true,
    sparse: true,                                      // Allows multiple null values (admins won't have studentId)
    match: [/^[A-Z0-9]{8}$/, 'Student ID must be 8 alphanumeric characters']
  },
  
  // Role-based access control
  role: {
    type: String,
    enum: ['student', 'admin'],                        // Only allow these two roles
    default: 'student'                                 // New users default to student
  },
  
  // Optional contact information
  phone: {
    type: String,
    match: [/^\(\d{3}\) \d{3}-\d{4}$/, 'Phone must be in format (123) 456-7890']
  },
  
  // Optional address information (structured as subdocument)
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String
  },
  
  // Optional demographic information
  dateOfBirth: Date,
  enrolledCourses: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course'
  }],
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

userSchema.pre('save', function(next) {
  if (this.role === 'student' && !this.studentId) {
    this.studentId = 'STU' + Date.now().toString().slice(-5);
  }
  next();
});

userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.calculateTotalTuition = async function() {
  await this.populate('enrolledCourses');
  return this.enrolledCourses.reduce((total, course) => total + course.tuition, 0);
};

userSchema.methods.calculateTotalCredits = async function() {
  await this.populate('enrolledCourses');
  return this.enrolledCourses.reduce((total, course) => total + course.credits, 0);
};

module.exports = mongoose.model('User', userSchema);