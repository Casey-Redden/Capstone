/**
 * COURSE MODAL COMPONENT
 * 
 * This component provides a comprehensive modal dialog for creating and editing courses.
 * It demonstrates advanced React patterns and form handling techniques:
 * 
 * Key Learning Concepts:
 * - Complex form handling with nested objects and arrays
 * - Custom form controls (day selector buttons)
 * - Watch functionality for reactive form updates
 * - Advanced validation patterns
 * - Data transformation for API compatibility
 * - Interactive UI components (toggle buttons)
 * 
 * Technical Features:
 * - Multi-step form sections with clear organization
 * - Dynamic day selection with visual feedback
 * - Time input handling and validation
 * - Nested object creation (schedule, location)
 * - Array handling (days, prerequisites)
 * - Form reset with complex default values
 */

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';           // Advanced form management
import { courseAPI } from '../../services/api';      // Course-specific API calls
import toast from 'react-hot-toast';                 // User notifications
import {
  X,              // Close modal icon
  BookOpen,       // Course/book icon
  Code,           // Course code icon
  User,           // Instructor icon
  DollarSign,     // Tuition/money icon
  Calendar,       // Semester/date icon
  Clock,          // Time scheduling icon
  MapPin,         // Location icon
  Users,          // Capacity/students icon
  Save,           // Save action icon
  GraduationCap   // Credits/academic icon
} from 'lucide-react'; // Consistent icon library

const CourseModal = ({ isOpen, onClose, editingCourse, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const isEdit = !!editingCourse;

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors }
  } = useForm();

  const watchDays = watch('days', []);

  useEffect(() => {
    if (isOpen) {
      if (editingCourse) {
        // Pre-fill form for editing
        reset({
          courseCode: editingCourse.courseCode,
          title: editingCourse.title,
          description: editingCourse.description,
          credits: editingCourse.credits,
          tuition: editingCourse.tuition,
          instructor: editingCourse.instructor,
          days: editingCourse.schedule?.days || [],
          startTime: editingCourse.schedule?.startTime || '',
          endTime: editingCourse.schedule?.endTime || '',
          building: editingCourse.location?.building || '',
          room: editingCourse.location?.room || '',
          capacity: editingCourse.capacity,
          semester: editingCourse.semester,
          year: editingCourse.year,
          prerequisites: editingCourse.prerequisites?.join(', ') || ''
        });
      } else {
        // Reset form for new course
        reset({
          courseCode: '',
          title: '',
          description: '',
          credits: 3,
          tuition: 0,
          instructor: '',
          days: [],
          startTime: '',
          endTime: '',
          building: '',
          room: '',
          capacity: 30,
          semester: 'Fall',
          year: new Date().getFullYear(),
          prerequisites: ''
        });
      }
    }
  }, [isOpen, editingCourse, reset]);

  const onSubmit = async (data) => {
    try {
      setLoading(true);
      
      const courseData = {
        courseCode: data.courseCode.toUpperCase(),
        title: data.title,
        description: data.description,
        credits: parseInt(data.credits),
        tuition: parseFloat(data.tuition),
        instructor: data.instructor,
        schedule: {
          days: data.days,
          startTime: data.startTime,
          endTime: data.endTime
        },
        location: {
          building: data.building,
          room: data.room
        },
        capacity: parseInt(data.capacity),
        semester: data.semester,
        year: parseInt(data.year),
        prerequisites: data.prerequisites ? 
          data.prerequisites.split(',').map(p => p.trim().toUpperCase()).filter(p => p) : []
      };

      let response;
      if (isEdit) {
        response = await courseAPI.updateCourse(editingCourse._id, courseData);
        toast.success('Course updated successfully! 🎉');
      } else {
        response = await courseAPI.createCourse(courseData);
        toast.success('Course created successfully! 🎉');
      }

      onSuccess(response.data.course);
      onClose();
    } catch (error) {
      console.error('Course operation failed:', error);
      const errorMessage = error.response?.data?.error || 'Operation failed';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Available days for course scheduling
  const dayOptions = [
    'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'
  ];

  /**
   * Day Toggle Handler - Advanced React Pattern
   * 
   * This function demonstrates several important concepts:
   * - Immutable array updates (spread operator)
   * - Conditional array manipulation (add/remove items)
   * - Form integration with custom controls
   * - State synchronization with form library
   * 
   * How it works:
   * 1. Get current selected days from form watch
   * 2. Check if the clicked day is already selected
   * 3. If selected: remove it (filter out)
   * 4. If not selected: add it (spread operator)
   * 5. Update form state with new days array
   * 
   * @param {string} day - The day to toggle (e.g., 'Monday')
   */
  const handleDayToggle = (day) => {
    // Get current days from form state (watch provides real-time values)
    const currentDays = watchDays || [];
    
    // Toggle logic: if day exists, remove it; if not, add it
    const newDays = currentDays.includes(day)
      ? currentDays.filter(d => d !== day)    // Remove: filter out the day
      : [...currentDays, day];                // Add: spread current days + new day
    
    // Update form with new days array while preserving other form values
    // watch() gets all current form values, then we override just the days
    reset({ ...watch(), days: newDays });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg mr-3">
              <BookOpen className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                {isEdit ? 'Edit Course' : 'Create New Course'}
              </h2>
              <p className="text-sm text-gray-500">
                {isEdit ? 'Update course information' : 'Add a new course to the catalog'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={loading}
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="p-6">
          {/* Basic Information */}
          <div className="mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Course Information</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Course Code *
                </label>
                <div className="relative">
                  <Code className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    {...register('courseCode', { 
                      required: 'Course code is required',
                      pattern: {
                        value: /^[A-Za-z]{2,4}\d{3,4}$/,
                        message: 'Course code must be like CS101 or MATH1050'
                      }
                    })}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent uppercase"
                    placeholder="e.g., CS101"
                  />
                </div>
                {errors.courseCode && (
                  <p className="mt-1 text-sm text-red-600">{errors.courseCode.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Credits *
                </label>
                <div className="relative">
                  <GraduationCap className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <select
                    {...register('credits', { 
                      required: 'Credits are required',
                      min: { value: 1, message: 'Credits must be at least 1' },
                      max: { value: 6, message: 'Credits cannot exceed 6' }
                    })}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  >
                    <option value="">Select Credits</option>
                    {[1, 2, 3, 4, 5, 6].map(num => (
                      <option key={num} value={num}>{num} Credit{num !== 1 ? 's' : ''}</option>
                    ))}
                  </select>
                </div>
                {errors.credits && (
                  <p className="mt-1 text-sm text-red-600">{errors.credits.message}</p>
                )}
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Course Title *
              </label>
              <input
                type="text"
                {...register('title', { 
                  required: 'Course title is required',
                  maxLength: { value: 100, message: 'Title cannot exceed 100 characters' }
                })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="Enter course title"
              />
              {errors.title && (
                <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
              )}
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Course Description *
              </label>
              <textarea
                {...register('description', { 
                  required: 'Course description is required',
                  maxLength: { value: 1000, message: 'Description cannot exceed 1000 characters' }
                })}
                rows="4"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="Enter course description"
              />
              {errors.description && (
                <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
              )}
            </div>
          </div>

          {/* Instructor & Financial Info */}
          <div className="mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Instructor & Financial</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Instructor *
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    {...register('instructor', { required: 'Instructor name is required' })}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="Enter instructor name"
                  />
                </div>
                {errors.instructor && (
                  <p className="mt-1 text-sm text-red-600">{errors.instructor.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tuition ($) *
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    {...register('tuition', { 
                      required: 'Tuition amount is required',
                      min: { value: 0, message: 'Tuition cannot be negative' }
                    })}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="0.00"
                  />
                </div>
                {errors.tuition && (
                  <p className="mt-1 text-sm text-red-600">{errors.tuition.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Schedule */}
          <div className="mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Schedule</h3>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Class Days *
              </label>
              <div className="flex flex-wrap gap-2">
                {dayOptions.map(day => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => handleDayToggle(day)}
                    className={`px-3 py-2 text-sm rounded-md border transition-colors ${
                      (watchDays || []).includes(day)
                        ? 'bg-green-100 text-green-800 border-green-300'
                        : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    {day.substring(0, 3)}
                  </button>
                ))}
              </div>
              <input
                type="hidden"
                {...register('days', { 
                  required: 'At least one class day is required',
                  validate: value => value.length > 0 || 'At least one class day is required'
                })}
              />
              {errors.days && (
                <p className="mt-1 text-sm text-red-600">{errors.days.message}</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Start Time *
                </label>
                <div className="relative">
                  <Clock className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <input
                    type="time"
                    {...register('startTime', { required: 'Start time is required' })}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>
                {errors.startTime && (
                  <p className="mt-1 text-sm text-red-600">{errors.startTime.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  End Time *
                </label>
                <div className="relative">
                  <Clock className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <input
                    type="time"
                    {...register('endTime', { required: 'End time is required' })}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>
                {errors.endTime && (
                  <p className="mt-1 text-sm text-red-600">{errors.endTime.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Location & Capacity */}
          <div className="mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Location & Capacity</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Building *
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    {...register('building', { required: 'Building is required' })}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="e.g., Science Hall"
                  />
                </div>
                {errors.building && (
                  <p className="mt-1 text-sm text-red-600">{errors.building.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Room *
                </label>
                <input
                  type="text"
                  {...register('room', { required: 'Room is required' })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="e.g., 101"
                />
                {errors.room && (
                  <p className="mt-1 text-sm text-red-600">{errors.room.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Capacity *
                </label>
                <div className="relative">
                  <Users className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <input
                    type="number"
                    min="1"
                    {...register('capacity', { 
                      required: 'Capacity is required',
                      min: { value: 1, message: 'Capacity must be at least 1' }
                    })}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="30"
                  />
                </div>
                {errors.capacity && (
                  <p className="mt-1 text-sm text-red-600">{errors.capacity.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Academic Details */}
          <div className="mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Academic Details</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Semester *
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <select
                    {...register('semester', { required: 'Semester is required' })}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  >
                    <option value="">Select Semester</option>
                    <option value="Fall">Fall</option>
                    <option value="Spring">Spring</option>
                    <option value="Summer">Summer</option>
                  </select>
                </div>
                {errors.semester && (
                  <p className="mt-1 text-sm text-red-600">{errors.semester.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Year *
                </label>
                <input
                  type="number"
                  min="2024"
                  {...register('year', { 
                    required: 'Year is required',
                    min: { value: 2024, message: 'Year must be 2024 or later' }
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="2024"
                />
                {errors.year && (
                  <p className="mt-1 text-sm text-red-600">{errors.year.message}</p>
                )}
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Prerequisites
              </label>
              <input
                type="text"
                {...register('prerequisites')}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="e.g., CS101, MATH200 (comma separated)"
              />
              <p className="mt-1 text-xs text-gray-500">
                Enter course codes separated by commas (optional)
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end space-x-3 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 text-sm font-medium text-white bg-green-600 border border-transparent rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 flex items-center"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  {isEdit ? 'Updating...' : 'Creating...'}
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  {isEdit ? 'Update Course' : 'Create Course'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CourseModal;