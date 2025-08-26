import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { userAPI, courseAPI } from '../services/api';
import {
  BookOpen,
  Calendar,
  DollarSign,
  Clock,
  MapPin,
  User,
  TrendingUp,
  Award,
  Bell
} from 'lucide-react';
import LoadingSpinner from '../components/ui/LoadingSpinner';

const Dashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  const fetchDashboardData = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const [userResponse, coursesResponse] = await Promise.all([
        userAPI.getUser(user.id),
        courseAPI.getCourses({ limit: 5 })
      ]);

      setDashboardData({
        user: userResponse.data.user,
        recentCourses: coursesResponse.data.courses
      });
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Failed to load dashboard data</p>
      </div>
    );
  }

  const { user: userData, recentCourses } = dashboardData;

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

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Welcome Header */}
        <div className="bg-gradient-to-r from-green-500 to-green-400 rounded-xl p-6 mb-8 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-poppins text-3xl font-bold mb-2">
                {getGreeting()}, {user.firstName}! 👋
              </h1>
              <p className="text-green-100">
                Welcome back to your learning journey
              </p>
            </div>
            <div className="hidden md:block">
              <div className="text-right">
                <p className="text-green-100">Student ID</p>
                <p className="font-bold text-xl">{userData.studentId}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="card">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-100 rounded-full">
                <BookOpen className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-gray-900">
                  {userData.enrolledCourses?.length || 0}
                </h3>
                <p className="text-gray-600">Enrolled Courses</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-100 rounded-full">
                <Award className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-gray-900">
                  {userData.totalCredits || 0}
                </h3>
                <p className="text-gray-600">Total Credits</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-yellow-100 rounded-full">
                <DollarSign className="w-6 h-6 text-yellow-600" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-gray-900">
                  {formatCurrency(userData.totalTuition || 0)}
                </h3>
                <p className="text-gray-600">Total Tuition</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* My Courses */}
          <div className="lg:col-span-2">
            <div className="card">
              <div className="card-header">
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-semibold">My Current Courses</h2>
                  <Link to="/courses" className="btn btn-sm btn-primary">
                    Browse All Courses
                  </Link>
                </div>
              </div>

              {userData.enrolledCourses?.length > 0 ? (
                <div className="space-y-4">
                  {userData.enrolledCourses.map((course) => (
                    <div
                      key={course._id}
                      className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h3 className="font-semibold text-gray-900">
                            {course.courseCode} - {course.title}
                          </h3>
                          <p className="text-sm text-gray-600 mt-1">
                            {course.description}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="badge badge-primary">
                            {course.credits} credits
                          </span>
                          <p className="text-sm text-gray-500 mt-1">
                            {formatCurrency(course.tuition)}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm text-gray-600">
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4" />
                          {formatSchedule(course)}
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4" />
                          {course.location.building} {course.location.room}
                        </div>
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4" />
                          {course.instructor}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No courses enrolled yet
                  </h3>
                  <p className="text-gray-500 mb-4">
                    Start your learning journey by enrolling in courses
                  </p>
                  <Link to="/courses" className="btn btn-primary">
                    Browse Courses
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <div className="card">
              <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <Link
                  to="/courses"
                  className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <BookOpen className="w-5 h-5 text-green-600" />
                  <span>Browse Courses</span>
                </Link>
                <Link
                  to="/profile"
                  className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <User className="w-5 h-5 text-green-600" />
                  <span>Update Profile</span>
                </Link>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="card">
              <h3 className="text-lg font-semibold mb-4">
                <Bell className="w-5 h-5 inline mr-2" />
                Recent Activity
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                  <div>
                    <p className="text-gray-700">Profile updated successfully</p>
                    <p className="text-gray-500">2 hours ago</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                  <div>
                    <p className="text-gray-700">Enrolled in new course</p>
                    <p className="text-gray-500">1 day ago</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2"></div>
                  <div>
                    <p className="text-gray-700">Account created</p>
                    <p className="text-gray-500">3 days ago</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Popular Courses */}
            <div className="card">
              <h3 className="text-lg font-semibold mb-4">
                <TrendingUp className="w-5 h-5 inline mr-2" />
                Popular Courses
              </h3>
              <div className="space-y-3">
                {recentCourses.slice(0, 3).map((course) => (
                  <div key={course._id} className="border-l-4 border-green-500 pl-3">
                    <h4 className="font-medium text-sm text-gray-900">
                      {course.courseCode}
                    </h4>
                    <p className="text-xs text-gray-600">{course.title}</p>
                    <p className="text-xs text-gray-500">
                      {course.enrolledStudents.length}/{course.capacity} enrolled
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;