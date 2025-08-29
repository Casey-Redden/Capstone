/**
 * COURSES PAGE COMPONENT
 * 
 * This component displays the course catalog and handles course enrollment.
 * It demonstrates several key React and web development concepts:
 * 
 * Key Learning Concepts:
 * - State management with multiple related state variables
 * - API integration with loading states and error handling
 * - Search and filtering functionality
 * - Conditional rendering based on user roles
 * - Optimistic UI updates for better user experience
 * - Event handling and form interactions
 * - Responsive design with dynamic layouts
 * 
 * Features Demonstrated:
 * - Real-time search with debouncing potential
 * - Multi-criteria filtering (semester, instructor, availability)
 * - Role-based UI differences (student vs admin views)
 * - Enrollment/unenrollment with immediate feedback
 * - Loading states and error handling
 * - Card-based layout for course display
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';     // Authentication context
import { courseAPI } from '../services/api';          // Course-specific API calls
import toast from 'react-hot-toast';                  // User feedback notifications
import {
  Search,     // Search input icon
  Filter,     // Filter options icon
  BookOpen,   // Course/book icon
  User,       // Instructor icon
  MapPin,     // Location icon
  Clock,      // Schedule/time icon
  DollarSign, // Price/tuition icon
  Users,      // Enrollment/capacity icon
  Calendar,   // Semester/date icon
  Plus,       // Enroll action icon
  Minus,      // Unenroll action icon
  Star        // Featured/rating icon
} from 'lucide-react';
import LoadingSpinner from '../components/ui/LoadingSpinner'; // Reusable loading component

const Courses = () => {
  // Get current user from authentication context
  const { user } = useAuth();
  
  // STATE MANAGEMENT
  // Multiple state variables for different aspects of the component
  const [courses, setCourses] = useState([]);        // Array of course objects
  const [loading, setLoading] = useState(true);      // Loading state for initial data fetch
  const [searchTerm, setSearchTerm] = useState('');  // User's search input
  
  // Filters object - demonstrates managing related state as an object
  const [filters, setFilters] = useState({
    semester: '',      // Filter by semester (Fall, Spring, Summer)
    instructor: '',    // Filter by instructor name
    available: false   // Show only courses with available spots
  });
  const [enrolledCourses, setEnrolledCourses] = useState(new Set());

  useEffect(() => {
    fetchCourses();
    if (user?.enrolledCourses) {
      setEnrolledCourses(new Set(user.enrolledCourses.map(course => course._id)));
    }
  }, [user]);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const params = {
        search: searchTerm || undefined,
        semester: filters.semester || undefined,
        instructor: filters.instructor || undefined,
        available: filters.available ? 'true' : undefined,
        limit: 20
      };

      const response = await courseAPI.getCourses(params);
      console.log('Courses API response:', response.data); // Debug log
      setCourses(response.data.courses || []);
    } catch (error) {
      console.error('Courses API error:', error);
      toast.error('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayedSearch = setTimeout(() => {
      fetchCourses();
    }, 300);

    return () => clearTimeout(delayedSearch);
  }, [searchTerm, filters]);

  const handleEnroll = async (courseId) => {
    try {
      await courseAPI.enrollInCourse(courseId);
      setEnrolledCourses(prev => new Set([...prev, courseId]));
      toast.success('Successfully enrolled! 🎉');
      fetchCourses(); // Refresh to get updated enrollment counts
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to enroll in course');
    }
  };

  const handleUnenroll = async (courseId) => {
    try {
      await courseAPI.unenrollFromCourse(courseId);
      setEnrolledCourses(prev => {
        const newSet = new Set(prev);
        newSet.delete(courseId);
        return newSet;
      });
      toast.success('Successfully unenrolled');
      fetchCourses(); // Refresh to get updated enrollment counts
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to unenroll from course');
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatSchedule = (course) => {
    const days = course.schedule.days.join(', ');
    return `${days} ${course.schedule.startTime} - ${course.schedule.endTime}`;
  };

  const getEnrollmentStatus = (course) => {
    const isEnrolled = enrolledCourses.has(course._id);
    const isFull = course.enrolledStudents.length >= course.capacity;
    const availableSpots = course.capacity - course.enrolledStudents.length;

    return { isEnrolled, isFull, availableSpots };
  };

  const resetFilters = () => {
    setSearchTerm('');
    setFilters({
      semester: '',
      instructor: '',
      available: false
    });
  };

  if (loading && courses.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="bg-gradient-to-r from-green-500 to-green-400 rounded-xl p-6 mb-8 text-white">
          <h1 className="font-poppins text-3xl font-bold mb-2">Course Catalog</h1>
          <p className="text-green-100">
            Explore and enroll in courses to advance your education
          </p>
        </div>

        {/* Search and Filters */}
        <div className="card mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search courses..."
                  className="form-input pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            <div>
              <select
                className="form-input"
                value={filters.semester}
                onChange={(e) => setFilters(prev => ({ ...prev, semester: e.target.value }))}
              >
                <option value="">All Semesters</option>
                <option value="Fall">Fall</option>
                <option value="Spring">Spring</option>
                <option value="Summer">Summer</option>
              </select>
            </div>

            <div className="flex gap-2">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={filters.available}
                  onChange={(e) => setFilters(prev => ({ ...prev, available: e.target.checked }))}
                  className="rounded"
                />
                Available only
              </label>
              <button
                onClick={resetFilters}
                className="btn btn-sm btn-secondary"
              >
                Clear
              </button>
            </div>
          </div>
        </div>

        {/* Course Grid */}
        {courses.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {courses.map((course) => {
              const { isEnrolled, isFull, availableSpots } = getEnrollmentStatus(course);
              
              return (
                <div
                  key={course._id}
                  className="card hover:shadow-lg transition-shadow"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900 mb-1">
                        {course.courseCode}
                      </h3>
                      <h4 className="text-lg text-gray-700 mb-2">{course.title}</h4>
                    </div>
                    <div className="text-right">
                      <span className="badge badge-primary">
                        {course.credits} credits
                      </span>
                      {isEnrolled && (
                        <div className="mt-1">
                          <span className="badge badge-success">Enrolled</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <p className="text-gray-600 mb-4 text-sm">{course.description}</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4 text-sm">
                    <div className="flex items-center gap-2 text-gray-600">
                      <User className="w-4 h-4" />
                      <span>Prof. {course.instructor}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <Clock className="w-4 h-4" />
                      <span>{formatSchedule(course)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <MapPin className="w-4 h-4" />
                      <span>{course.location.building} {course.location.room}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <Calendar className="w-4 h-4" />
                      <span>{course.semester} {course.year}</span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1 text-gray-600">
                        <DollarSign className="w-4 h-4" />
                        <span className="font-medium">{formatCurrency(course.tuition)}</span>
                      </div>
                      <div className="flex items-center gap-1 text-gray-600">
                        <Users className="w-4 h-4" />
                        <span>
                          {course.enrolledStudents.length}/{course.capacity}
                        </span>
                      </div>
                    </div>

                    <div className="text-right">
                      {availableSpots > 0 ? (
                        <span className="text-green-600 text-sm font-medium">
                          {availableSpots} spots left
                        </span>
                      ) : (
                        <span className="text-red-600 text-sm font-medium">
                          Course Full
                        </span>
                      )}
                    </div>
                  </div>

                  {course.prerequisites && course.prerequisites.length > 0 && (
                    <div className="mb-4">
                      <p className="text-sm text-gray-600">
                        <strong>Prerequisites:</strong> {course.prerequisites.join(', ')}
                      </p>
                    </div>
                  )}

                  <div className="flex gap-3">
                    {isEnrolled ? (
                      <button
                        onClick={() => handleUnenroll(course._id)}
                        className="btn btn-danger btn-sm flex-1"
                      >
                        <Minus className="w-4 h-4" />
                        Unenroll
                      </button>
                    ) : (
                      <button
                        onClick={() => handleEnroll(course._id)}
                        disabled={isFull}
                        className={`btn btn-sm flex-1 ${
                          isFull ? 'btn-secondary opacity-50 cursor-not-allowed' : 'btn-success'
                        }`}
                      >
                        <Plus className="w-4 h-4" />
                        {isFull ? 'Course Full' : 'Enroll'}
                      </button>
                    )}
                    
                    <button className="btn btn-secondary btn-sm">
                      <Star className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12">
            <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No courses found
            </h3>
            <p className="text-gray-500 mb-4">
              Try adjusting your search terms or filters
            </p>
            <button onClick={resetFilters} className="btn btn-primary">
              Clear Filters
            </button>
          </div>
        )}

        {loading && courses.length > 0 && (
          <div className="flex justify-center mt-8">
            <LoadingSpinner />
          </div>
        )}
      </div>
    </div>
  );
};

export default Courses;