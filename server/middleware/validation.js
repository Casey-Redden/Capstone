const Joi = require('joi');
const logger = require('../config/logger');

const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body);
    
    if (error) {
      const errorMessage = error.details.map(detail => detail.message).join(', ');
      logger.warn(`Validation error: ${errorMessage}`, {
        url: req.originalUrl,
        method: req.method,
        body: req.body
      });
      
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        details: errorMessage
      });
    }
    
    next();
  };
};

const userRegistrationSchema = Joi.object({
  firstName: Joi.string().min(2).max(50).required(),
  lastName: Joi.string().min(2).max(50).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  phone: Joi.string().pattern(/^\(\d{3}\) \d{3}-\d{4}$/).optional(),
  dateOfBirth: Joi.date().optional(),
  address: Joi.object({
    street: Joi.string().optional(),
    city: Joi.string().optional(),
    state: Joi.string().optional(),
    zipCode: Joi.string().optional()
  }).optional()
});

const userLoginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

const courseSchema = Joi.object({
  courseCode: Joi.string().pattern(/^[A-Z]{2,4}\d{3,4}$/).required(),
  title: Joi.string().min(3).max(100).required(),
  description: Joi.string().min(10).max(500).required(),
  credits: Joi.number().min(1).max(6).required(),
  tuition: Joi.number().min(0).required(),
  instructor: Joi.string().min(3).required(),
  schedule: Joi.object({
    days: Joi.array().items(Joi.string().valid('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday')).min(1).required(),
    startTime: Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).required(),
    endTime: Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).required()
  }).required(),
  location: Joi.object({
    building: Joi.string().required(),
    room: Joi.string().required()
  }).required(),
  capacity: Joi.number().min(1).required(),
  prerequisites: Joi.array().items(Joi.string()).optional(),
  semester: Joi.string().valid('Fall', 'Spring', 'Summer').required(),
  year: Joi.number().min(2024).required()
});

const userUpdateSchema = Joi.object({
  firstName: Joi.string().min(2).max(50).optional(),
  lastName: Joi.string().min(2).max(50).optional(),
  phone: Joi.string().pattern(/^\(\d{3}\) \d{3}-\d{4}$/).optional(),
  dateOfBirth: Joi.date().optional(),
  address: Joi.object({
    street: Joi.string().optional(),
    city: Joi.string().optional(),
    state: Joi.string().optional(),
    zipCode: Joi.string().optional()
  }).optional()
});

module.exports = {
  validate,
  userRegistrationSchema,
  userLoginSchema,
  courseSchema,
  userUpdateSchema
};