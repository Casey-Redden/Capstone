import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { userAPI, courseAPI } from '../services/api';
import toast from 'react-hot-toast';
import {
  Users,
  BookOpen,
  Search,
  Plus,
  Edit,
  Trash2,
  UserPlus,
  UserMinus,
  Filter,
  Download,
  TrendingUp,
  Award,
  DollarSign
} from 'lucide-react';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import UserModal from '../components/modals/UserModal';
import CourseModal from '../components/modals/CourseModal';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalCourses: 0,
    totalEnrollments: 0,
    totalRevenue: 0
  });

  // Modal states
  const [showUserModal, setShowUserModal] = useState(false);
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [editingCourse, setEditingCourse] = useState(null);

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'users' || activeTab === 'overview') {
        const usersResponse = await userAPI.getUsers({ search: searchTerm, limit: 50 });
        setUsers(usersResponse.data.users);
      }
      
      if (activeTab === 'courses' || activeTab === 'overview') {
        const coursesResponse = await courseAPI.getCourses({ search: searchTerm, limit: 50 });
        setCourses(coursesResponse.data.courses);
      }

      if (activeTab === 'overview') {
        const totalUsers = users.length;
        const totalCourses = courses.length;
        const totalEnrollments = users.reduce((sum, user) => sum + (user.enrolledCourses?.length || 0), 0);
        const totalRevenue = users.reduce((sum, user) => sum + (user.totalTuition || 0), 0);
        
        setStats({
          totalUsers,
          totalCourses,
          totalEnrollments,
          totalRevenue
        });
      }
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    
    try {
      await userAPI.deleteUser(userId);
      setUsers(users.filter(u => u._id !== userId));
      toast.success('User deleted successfully');
    } catch (error) {
      toast.error('Failed to delete user');
    }
  };

  const handleDeleteCourse = async (courseId) => {
    if (!window.confirm('Are you sure you want to delete this course?')) return;
    
    try {
      await courseAPI.deleteCourse(courseId);
      setCourses(courses.filter(c => c._id !== courseId));
      toast.success('Course deleted successfully');
    } catch (error) {
      toast.error('Failed to delete course');
    }
  };

  const handleEnrollUser = async (userId, courseId) => {
    try {
      await userAPI.enrollUser(userId, courseId);
      toast.success('User enrolled successfully');
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to enroll user');
    }
  };

  const handleUnenrollUser = async (userId, courseId) => {
    try {
      await userAPI.unenrollUser(userId, courseId);
      toast.success('User unenrolled successfully');
      fetchData();
    } catch (error) {
      toast.error('Failed to unenroll user');
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Modal handlers
  const handleUserModalSuccess = (newUser) => {
    setUsers(prevUsers => {
      if (editingUser) {
        // Update existing user
        return prevUsers.map(user => user._id === newUser._id ? newUser : user);
      } else {
        // Add new user
        return [newUser, ...prevUsers];
      }
    });
    setEditingUser(null);
    setShowUserModal(false);
  };

  const handleCourseModalSuccess = (newCourse) => {
    setCourses(prevCourses => {
      if (editingCourse) {
        // Update existing course
        return prevCourses.map(course => course._id === newCourse._id ? newCourse : course);
      } else {
        // Add new course
        return [newCourse, ...prevCourses];
      }
    });
    setEditingCourse(null);
    setShowCourseModal(false);
  };

  const StatCard = ({ icon: Icon, title, value, color = 'green' }) => (
    <div className="card">
      <div className="flex items-center gap-4">
        <div className={`p-3 bg-${color}-100 rounded-full`}>
          <Icon className={`w-6 h-6 text-${color}-600`} />
        </div>
        <div>
          <h3 className="text-2xl font-bold text-gray-900">{value}</h3>
          <p className="text-gray-600">{title}</p>
        </div>
      </div>
    </div>
  );

  const TabButton = ({ tabKey, label, icon: Icon }) => (
    <button
      onClick={() => setActiveTab(tabKey)}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
        activeTab === tabKey
          ? 'bg-green-100 text-green-700'
          : 'text-gray-600 hover:text-green-600 hover:bg-green-50'
      }`}
    >
      <Icon className="w-4 h-4" />
      {label}
    </button>
  );

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-500 to-green-400 rounded-xl p-6 mb-8 text-white">
          <h1 className="font-poppins text-3xl font-bold mb-2">Admin Dashboard</h1>
          <p className="text-green-100">
            Manage users, courses, and system overview
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="card mb-8">
          <div className="flex flex-wrap gap-2">
            <TabButton tabKey="overview" label="Overview" icon={TrendingUp} />
            <TabButton tabKey="users" label="Users" icon={Users} />
            <TabButton tabKey="courses" label="Courses" icon={BookOpen} />
          </div>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard
                icon={Users}
                title="Total Users"
                value={stats.totalUsers}
                color="blue"
              />
              <StatCard
                icon={BookOpen}
                title="Total Courses"
                value={stats.totalCourses}
                color="green"
              />
              <StatCard
                icon={Award}
                title="Total Enrollments"
                value={stats.totalEnrollments}
                color="yellow"
              />
              <StatCard
                icon={DollarSign}
                title="Total Revenue"
                value={formatCurrency(stats.totalRevenue)}
                color="green"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Recent Users */}
              <div className="card">
                <div className="card-header">
                  <h3 className="text-lg font-semibold">Recent Users</h3>
                </div>
                <div className="space-y-3">
                  {users.slice(0, 5).map((user) => (
                    <div key={user._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium">{user.firstName} {user.lastName}</p>
                        <p className="text-sm text-gray-600">{user.email}</p>
                      </div>
                      <span className={`badge ${user.role === 'admin' ? 'badge-danger' : 'badge-primary'}`}>
                        {user.role}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Popular Courses */}
              <div className="card">
                <div className="card-header">
                  <h3 className="text-lg font-semibold">Popular Courses</h3>
                </div>
                <div className="space-y-3">
                  {courses
                    .sort((a, b) => b.enrolledStudents.length - a.enrolledStudents.length)
                    .slice(0, 5)
                    .map((course) => (
                      <div key={course._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium">{course.courseCode}</p>
                          <p className="text-sm text-gray-600">{course.title}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium">{course.enrolledStudents.length}/{course.capacity}</p>
                          <p className="text-xs text-gray-500">enrolled</p>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="space-y-6">
            <div className="card">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold">User Management</h2>
                <button
                  onClick={() => setShowUserModal(true)}
                  className="btn btn-primary"
                >
                  <Plus className="w-4 h-4" />
                  Add User
                </button>
              </div>

              <div className="flex gap-4 mb-6">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search users..."
                    className="form-input pl-10"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <button onClick={fetchData} className="btn btn-secondary">
                  <Filter className="w-4 h-4" />
                  Filter
                </button>
              </div>

              {loading ? (
                <div className="flex justify-center py-8">
                  <LoadingSpinner />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Student ID</th>
                        <th>Enrolled Courses</th>
                        <th>Total Tuition</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((user) => (
                        <tr key={user._id}>
                          <td>{user.firstName} {user.lastName}</td>
                          <td>{user.email}</td>
                          <td>
                            <span className={`badge ${user.role === 'admin' ? 'badge-danger' : 'badge-primary'}`}>
                              {user.role}
                            </span>
                          </td>
                          <td>{user.studentId || 'N/A'}</td>
                          <td>{user.enrolledCourses?.length || 0}</td>
                          <td>{formatCurrency(user.totalTuition || 0)}</td>
                          <td>
                            <div className="flex gap-2">
                              <button
                                onClick={() => {
                                  setEditingUser(user);
                                  setShowUserModal(true);
                                }}
                                className="btn btn-sm btn-secondary"
                              >
                                <Edit className="w-3 h-3" />
                              </button>
                              <button
                                onClick={() => handleDeleteUser(user._id)}
                                className="btn btn-sm btn-danger"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Courses Tab */}
        {activeTab === 'courses' && (
          <div className="space-y-6">
            <div className="card">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold">Course Management</h2>
                <button
                  onClick={() => setShowCourseModal(true)}
                  className="btn btn-primary"
                >
                  <Plus className="w-4 h-4" />
                  Add Course
                </button>
              </div>

              <div className="flex gap-4 mb-6">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search courses..."
                    className="form-input pl-10"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <button onClick={fetchData} className="btn btn-secondary">
                  <Filter className="w-4 h-4" />
                  Filter
                </button>
              </div>

              {loading ? (
                <div className="flex justify-center py-8">
                  <LoadingSpinner />
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {courses.map((course) => (
                    <div key={course._id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h3 className="font-semibold text-gray-900">
                            {course.courseCode} - {course.title}
                          </h3>
                          <p className="text-sm text-gray-600 mt-1">
                            {course.instructor} • {course.semester} {course.year}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setEditingCourse(course);
                              setShowCourseModal(true);
                            }}
                            className="btn btn-sm btn-secondary"
                          >
                            <Edit className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => handleDeleteCourse(course._id)}
                            className="btn btn-sm btn-danger"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 mb-3">
                        <div>Credits: {course.credits}</div>
                        <div>Tuition: {formatCurrency(course.tuition)}</div>
                        <div>Capacity: {course.capacity}</div>
                        <div>Enrolled: {course.enrolledStudents.length}</div>
                      </div>

                      <p className="text-sm text-gray-600 mb-3">{course.description}</p>
                      
                      <div className="flex justify-between items-center">
                        <span className={`badge ${course.enrolledStudents.length >= course.capacity ? 'badge-danger' : 'badge-success'}`}>
                          {course.enrolledStudents.length >= course.capacity ? 'Full' : 'Available'}
                        </span>
                        <span className="text-xs text-gray-500">
                          {course.location.building} {course.location.room}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* User Modal */}
      <UserModal
        isOpen={showUserModal}
        onClose={() => {
          setShowUserModal(false);
          setEditingUser(null);
        }}
        editingUser={editingUser}
        onSuccess={handleUserModalSuccess}
      />

      {/* Course Modal */}
      <CourseModal
        isOpen={showCourseModal}
        onClose={() => {
          setShowCourseModal(false);
          setEditingCourse(null);
        }}
        editingCourse={editingCourse}
        onSuccess={handleCourseModalSuccess}
      />
    </div>
  );
};

export default AdminDashboard;