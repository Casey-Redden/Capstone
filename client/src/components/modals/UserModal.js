/**
 * USER MODAL COMPONENT
 * 
 * This component provides a modal dialog for creating and editing user accounts.
 * It demonstrates several important React and web development concepts:
 * 
 * Key Learning Concepts:
 * - Modal implementation with portal-style rendering
 * - Dynamic form handling (create vs edit modes)
 * - Form validation with react-hook-form
 * - API integration for CRUD operations
 * - Conditional rendering and state management
 * - User experience patterns (loading states, validation feedback)
 * - Accessibility considerations for modal dialogs
 * 
 * Technical Features:
 * - Reusable modal component pattern
 * - Form pre-population for editing
 * - Client-side validation with error messages
 * - Optimistic UI updates (callback pattern)
 * - Loading states during API operations
 * - Responsive design with CSS Grid
 */

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';           // Form validation library
import { userAPI } from '../../services/api';        // API service layer
import toast from 'react-hot-toast';                 // Notification system
import {
  X,          // Close icon
  User,       // Generic user icon
  Mail,       // Email icon
  Phone,      // Phone icon
  Calendar,   // Date picker icon
  MapPin,     // Location/address icon
  Save,       // Save action icon
  UserCheck   // Role selection icon
} from 'lucide-react'; // Icon library

/**
 * UserModal Component
 * 
 * @param {boolean} isOpen - Controls modal visibility
 * @param {Function} onClose - Callback to close the modal
 * @param {Object|null} editingUser - User object for editing, null for creating new user
 * @param {Function} onSuccess - Callback executed after successful create/update
 */
const UserModal = ({ isOpen, onClose, editingUser, onSuccess }) => {
  // Local state for managing loading during API operations
  const [loading, setLoading] = useState(false);
  
  // Determine if we're in edit mode (editingUser exists) or create mode (null)
  // The !! converts the value to a boolean (truthy/falsy check)
  const isEdit = !!editingUser;

  // React Hook Form setup - provides form validation and state management
  const {
    register,    // Function to register form inputs for validation
    handleSubmit, // Function that handles form submission with validation
    reset,       // Function to reset form values (useful for clearing or pre-populating)
    formState: { errors } // Object containing validation error messages
  } = useForm();

  /**
   * useEffect Hook for Form Initialization
   * 
   * This effect runs whenever the modal opens or the editing user changes.
   * It handles two scenarios:
   * 1. Edit Mode: Pre-populate form with existing user data
   * 2. Create Mode: Reset form to default values
   * 
   * Key concepts demonstrated:
   * - Effect dependencies [isOpen, editingUser, reset]
   * - Conditional logic for different component modes
   * - Data transformation (date formatting for HTML inputs)
   * - Optional chaining (editingUser.address?.street)
   * - Default values for missing data
   */
  useEffect(() => {
    // Only initialize form when modal is open
    if (isOpen) {
      if (editingUser) {
        // EDIT MODE: Pre-fill form with existing user data
        reset({
          firstName: editingUser.firstName,
          lastName: editingUser.lastName,
          email: editingUser.email,
          role: editingUser.role,
          phone: editingUser.phone || '', // Default to empty string if no phone
          // Convert Date object to YYYY-MM-DD format for HTML date input
          dateOfBirth: editingUser.dateOfBirth ? 
            new Date(editingUser.dateOfBirth).toISOString().split('T')[0] : '',
          // Use optional chaining to safely access nested address properties
          street: editingUser.address?.street || '',
          city: editingUser.address?.city || '',
          state: editingUser.address?.state || '',
          zipCode: editingUser.address?.zipCode || ''
        });
      } else {
        // CREATE MODE: Reset form to default values for new user
        reset({
          firstName: '',
          lastName: '',
          email: '',
          role: 'student',    // Default role for new users
          phone: '',
          dateOfBirth: '',
          street: '',
          city: '',
          state: '',
          zipCode: ''
        });
      }
    }
  }, [isOpen, editingUser, reset]); // Dependencies that trigger this effect

  /**
   * Form Submission Handler
   * 
   * This async function handles both user creation and updates.
   * It demonstrates several important patterns:
   * - Async/await for handling API calls
   * - Try/catch error handling
   * - Loading state management
   * - Data transformation and validation
   * - User feedback via toast notifications
   * - Callback patterns for parent component updates
   * 
   * @param {Object} data - Form data from react-hook-form
   */
  const onSubmit = async (data) => {
    try {
      // Set loading state to disable form during API call
      setLoading(true);
      
      // Transform form data to match API expectations
      const userData = {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email.toLowerCase(), // Normalize email to lowercase
        role: data.role,
        // Use undefined instead of empty string for optional fields
        // This prevents empty strings from being stored in the database
        phone: data.phone || undefined,
        dateOfBirth: data.dateOfBirth || undefined,
        // Nested address object - only include if at least one field has data
        address: {
          street: data.street || undefined,
          city: data.city || undefined,
          state: data.state || undefined,
          zipCode: data.zipCode || undefined
        }
      };

      // Add default password for new users only
      if (!isEdit) {
        userData.password = 'TempPassword123!'; // Default password for new accounts
      }

      // Execute appropriate API call based on mode
      let response;
      if (isEdit) {
        // UPDATE existing user
        response = await userAPI.updateUser(editingUser._id, userData);
        toast.success('User updated successfully! 🎉');
      } else {
        // CREATE new user
        response = await userAPI.createUser(userData);
        toast.success('User created successfully! 🎉');
      }

      // Execute success callback to update parent component
      // This allows the parent to update its user list without refetching
      onSuccess(response.data.user);
      
      // Close the modal
      onClose();
    } catch (error) {
      // Handle API errors gracefully
      console.error('User operation failed:', error);
      
      // Extract user-friendly error message from API response
      const errorMessage = error.response?.data?.error || 'Operation failed';
      toast.error(errorMessage);
    } finally {
      // Always reset loading state, regardless of success or failure
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg mr-3">
              <User className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                {isEdit ? 'Edit User' : 'Create New User'}
              </h2>
              <p className="text-sm text-gray-500">
                {isEdit ? 'Update user information' : 'Add a new user to the system'}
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
            <h3 className="text-lg font-medium text-gray-900 mb-4">Basic Information</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  First Name *
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    {...register('firstName', { 
                      required: 'First name is required',
                      minLength: { value: 2, message: 'First name must be at least 2 characters' }
                    })}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter first name"
                  />
                </div>
                {errors.firstName && (
                  <p className="mt-1 text-sm text-red-600">{errors.firstName.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Last Name *
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    {...register('lastName', { 
                      required: 'Last name is required',
                      minLength: { value: 2, message: 'Last name must be at least 2 characters' }
                    })}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter last name"
                  />
                </div>
                {errors.lastName && (
                  <p className="mt-1 text-sm text-red-600">{errors.lastName.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email Address *
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <input
                    type="email"
                    {...register('email', { 
                      required: 'Email is required',
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: 'Invalid email address'
                      }
                    })}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter email address"
                  />
                </div>
                {errors.email && (
                  <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Role *
                </label>
                <div className="relative">
                  <UserCheck className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <select
                    {...register('role', { required: 'Role is required' })}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="student">Student</option>
                    <option value="admin">Administrator</option>
                  </select>
                </div>
                {errors.role && (
                  <p className="mt-1 text-sm text-red-600">{errors.role.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Contact Information */}
          <div className="mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Contact Information</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <input
                    type="tel"
                    {...register('phone')}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter phone number"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date of Birth
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <input
                    type="date"
                    {...register('dateOfBirth')}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Address Information */}
          <div className="mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Address Information</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Street Address
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    {...register('street')}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter street address"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    City
                  </label>
                  <input
                    type="text"
                    {...register('city')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter city"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    State
                  </label>
                  <input
                    type="text"
                    {...register('state')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter state"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    ZIP Code
                  </label>
                  <input
                    type="text"
                    {...register('zipCode')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter ZIP code"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Password Notice for New Users */}
          {!isEdit && (
            <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
              <p className="text-sm text-yellow-800">
                <strong>Note:</strong> New users will be created with the default password: <code>TempPassword123!</code>
                <br />
                Please advise them to change their password upon first login.
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end space-x-3 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 flex items-center"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  {isEdit ? 'Updating...' : 'Creating...'}
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  {isEdit ? 'Update User' : 'Create User'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserModal;