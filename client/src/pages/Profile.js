import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../contexts/AuthContext';
import { userAPI } from '../services/api';
import toast from 'react-hot-toast';
import {
  User,
  Mail,
  Phone,
  Calendar,
  MapPin,
  BookOpen,
  DollarSign,
  Clock,
  Save,
  GraduationCap
} from 'lucide-react';
import LoadingSpinner from '../components/ui/LoadingSpinner';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [profileData, setProfileData] = useState(null);
  const [editMode, setEditMode] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm();

  useEffect(() => {
    fetchProfile();
  }, [user]);

  const fetchProfile = async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      const response = await userAPI.getUser(user.id);
      setProfileData(response.data.user);
      
      reset({
        firstName: response.data.user.firstName,
        lastName: response.data.user.lastName,
        phone: response.data.user.phone || '',
        dateOfBirth: response.data.user.dateOfBirth ? 
          new Date(response.data.user.dateOfBirth).toISOString().split('T')[0] : '',
        street: response.data.user.address?.street || '',
        city: response.data.user.address?.city || '',
        state: response.data.user.address?.state || '',
        zipCode: response.data.user.address?.zipCode || ''
      });
    } catch (error) {
      toast.error('Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data) => {
    try {
      setLoading(true);
      const updateData = {
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone || undefined,
        dateOfBirth: data.dateOfBirth || undefined,
        address: {
          street: data.street || undefined,
          city: data.city || undefined,
          state: data.state || undefined,
          zipCode: data.zipCode || undefined
        }
      };

      const response = await userAPI.updateUser(user.id, updateData);
      setProfileData(response.data.user);
      updateUser({
        ...user,
        firstName: response.data.user.firstName,
        lastName: response.data.user.lastName
      });
      
      setEditMode(false);
      toast.success('Profile updated successfully! 🎉');
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  if (loading && !profileData) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!profileData) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Failed to load profile data</p>
      </div>
    );
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Not provided';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatSchedule = (course) => {
    const days = course.schedule.days.join(', ');
    return `${days} ${course.schedule.startTime} - ${course.schedule.endTime}`;
  };

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-gradient-to-r from-green-500 to-green-400 rounded-lg p-6 mb-8 text-white">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-white bg-opacity-20 rounded-full">
              <GraduationCap className="w-8 h-8" />
            </div>
            <div>
              <h1 className="font-poppins text-2xl font-bold">
                {profileData.firstName} {profileData.lastName}
              </h1>
              <p className="text-green-100">
                {profileData.role === 'student' ? '🎓 Student' : '👨‍💼 Administrator'}
                {profileData.studentId && ` • ID: ${profileData.studentId}`}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="card">
              <div className="card-header">
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-semibold">Personal Information</h2>
                  <button
                    onClick={() => setEditMode(!editMode)}
                    className={`btn btn-sm ${editMode ? 'btn-secondary' : 'btn-primary'}`}
                  >
                    {editMode ? 'Cancel' : 'Edit Profile'}
                  </button>
                </div>
              </div>

              {editMode ? (
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="form-group">
                      <label htmlFor="firstName" className="form-label">
                        <User className="w-4 h-4 inline mr-2" />
                        First Name
                      </label>
                      <input
                        id="firstName"
                        type="text"
                        className={`form-input ${errors.firstName ? 'error' : ''}`}
                        {...register('firstName', {
                          required: 'First name is required',
                          minLength: {
                            value: 2,
                            message: 'First name must be at least 2 characters'
                          }
                        })}
                      />
                      {errors.firstName && (
                        <span className="form-error">{errors.firstName.message}</span>
                      )}
                    </div>

                    <div className="form-group">
                      <label htmlFor="lastName" className="form-label">
                        <User className="w-4 h-4 inline mr-2" />
                        Last Name
                      </label>
                      <input
                        id="lastName"
                        type="text"
                        className={`form-input ${errors.lastName ? 'error' : ''}`}
                        {...register('lastName', {
                          required: 'Last name is required',
                          minLength: {
                            value: 2,
                            message: 'Last name must be at least 2 characters'
                          }
                        })}
                      />
                      {errors.lastName && (
                        <span className="form-error">{errors.lastName.message}</span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="form-group">
                      <label htmlFor="phone" className="form-label">
                        <Phone className="w-4 h-4 inline mr-2" />
                        Phone Number
                      </label>
                      <input
                        id="phone"
                        type="tel"
                        className={`form-input ${errors.phone ? 'error' : ''}`}
                        placeholder="(123) 456-7890"
                        {...register('phone', {
                          pattern: {
                            value: /^\(\d{3}\) \d{3}-\d{4}$/,
                            message: 'Phone must be in format (123) 456-7890'
                          }
                        })}
                      />
                      {errors.phone && (
                        <span className="form-error">{errors.phone.message}</span>
                      )}
                    </div>

                    <div className="form-group">
                      <label htmlFor="dateOfBirth" className="form-label">
                        <Calendar className="w-4 h-4 inline mr-2" />
                        Date of Birth
                      </label>
                      <input
                        id="dateOfBirth"
                        type="date"
                        className="form-input"
                        {...register('dateOfBirth')}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="street" className="form-label">
                      <MapPin className="w-4 h-4 inline mr-2" />
                      Street Address
                    </label>
                    <input
                      id="street"
                      type="text"
                      className="form-input"
                      placeholder="123 Main Street"
                      {...register('street')}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="form-group">
                      <label htmlFor="city" className="form-label">City</label>
                      <input
                        id="city"
                        type="text"
                        className="form-input"
                        placeholder="City"
                        {...register('city')}
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="state" className="form-label">State</label>
                      <input
                        id="state"
                        type="text"
                        className="form-input"
                        placeholder="State"
                        {...register('state')}
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="zipCode" className="form-label">ZIP Code</label>
                      <input
                        id="zipCode"
                        type="text"
                        className="form-input"
                        placeholder="12345"
                        {...register('zipCode')}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="btn btn-primary"
                  >
                    {loading ? (
                      <LoadingSpinner size="sm" />
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        Save Changes
                      </>
                    )}
                  </button>
                </form>
              ) : (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="form-label">
                        <Mail className="w-4 h-4 inline mr-2" />
                        Email Address
                      </label>
                      <p className="text-gray-700">{profileData.email}</p>
                    </div>

                    <div>
                      <label className="form-label">
                        <Phone className="w-4 h-4 inline mr-2" />
                        Phone Number
                      </label>
                      <p className="text-gray-700">{profileData.phone || 'Not provided'}</p>
                    </div>
                  </div>

                  <div>
                    <label className="form-label">
                      <Calendar className="w-4 h-4 inline mr-2" />
                      Date of Birth
                    </label>
                    <p className="text-gray-700">{formatDate(profileData.dateOfBirth)}</p>
                  </div>

                  <div>
                    <label className="form-label">
                      <MapPin className="w-4 h-4 inline mr-2" />
                      Address
                    </label>
                    <p className="text-gray-700">
                      {profileData.address ? (
                        <>
                          {profileData.address.street && (
                            <>{profileData.address.street}<br /></>
                          )}
                          {(profileData.address.city || profileData.address.state || profileData.address.zipCode) && (
                            <>{profileData.address.city} {profileData.address.state} {profileData.address.zipCode}</>
                          )}
                        </>
                      ) : (
                        'Not provided'
                      )}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-8">
            {profileData.role === 'student' && (
              <>
                <div className="card">
                  <h3 className="text-lg font-semibold mb-4">
                    <DollarSign className="w-5 h-5 inline mr-2" />
                    Financial Summary
                  </h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Total Credits:</span>
                      <span className="font-medium">{profileData.totalCredits || 0}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Total Tuition:</span>
                      <span className="font-bold text-green-600">
                        {formatCurrency(profileData.totalTuition || 0)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="card">
                  <h3 className="text-lg font-semibold mb-4">
                    <BookOpen className="w-5 h-5 inline mr-2" />
                    Current Courses
                  </h3>
                  {profileData.enrolledCourses?.length > 0 ? (
                    <div className="space-y-4">
                      {profileData.enrolledCourses.map((course) => (
                        <div key={course._id} className="border border-gray-200 rounded-lg p-4">
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-medium text-gray-900">
                              {course.courseCode}
                            </h4>
                            <span className="badge badge-primary">
                              {course.credits} credits
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 mb-2">{course.title}</p>
                          <div className="text-xs text-gray-500 space-y-1">
                            <div className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {formatSchedule(course)}
                            </div>
                            <div className="flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              {course.location.building} {course.location.room}
                            </div>
                            <div className="flex items-center gap-1">
                              <User className="w-3 h-3" />
                              {course.instructor}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500">No courses enrolled</p>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;