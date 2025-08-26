/**
 * LOGIN COMPONENT
 * 
 * This is the main login page for Big Brain University students and administrators.
 * 
 * Key Learning Concepts for Web Development Students:
 * - React functional components and hooks
 * - Form handling with react-hook-form library
 * - Authentication flow and state management
 * - Error handling and user feedback with toast notifications
 * - Responsive design with Tailwind CSS
 * - Integration with custom authentication context
 * 
 * This component demonstrates modern React patterns including:
 * - useState for local component state
 * - useEffect for side effects (adding CSS classes)
 * - Custom hooks (useAuth) for shared functionality
 * - Async/await for handling API calls
 * - Controlled components and form validation
 */

// Import React and necessary hooks
import React, { useState } from 'react';
import { Link } from 'react-router-dom';              // For navigation between pages
import { useForm } from 'react-hook-form';            // Popular form library for validation
import { useAuth } from '../contexts/AuthContext';    // Custom hook for authentication
import toast from 'react-hot-toast';                  // User-friendly notification library
import { LogIn, Mail, Lock, GraduationCap } from 'lucide-react'; // Icon library
import LoadingSpinner from '../components/ui/LoadingSpinner';      // Reusable loading component

const Login = () => {
  // LOCAL STATE MANAGEMENT
  // useState is a React hook that lets us add state to functional components
  const [loading, setLoading] = useState(false);     // Track whether login is in progress

  // CUSTOM HOOKS AND FORM SETUP
  const { login } = useAuth();                       // Get login function from auth context
  const {
    register,    // Function to register form fields with validation
    handleSubmit, // Function to handle form submission
    formState: { errors } // Object containing form validation errors
  } = useForm();  // react-hook-form setup for easy form management

  // SIDE EFFECTS - useEffect runs after component renders
  React.useEffect(() => {
    // Add CSS class to body when this component mounts (for styling)
    document.body.classList.add('auth-page');
    
    // Cleanup function - runs when component unmounts
    return () => {
      document.body.classList.remove('auth-page');
    };
  }, []); // Empty dependency array means this only runs once

  /**
   * FORM SUBMISSION HANDLER
   * 
   * This function is called when the user submits the login form.
   * It demonstrates proper async/await error handling patterns.
   */
  const onSubmit = async (data) => {
    setLoading(true);  // Show loading spinner while processing
    
    try {
      // Call the login function from our auth context
      // This will make an API call to authenticate the user
      const result = await login(data.email, data.password);
      
      if (result.success) {
        // Success: Show positive feedback to user
        toast.success('Welcome back! 🎉');
        // Note: The auth context will handle redirecting the user
      } else {
        // Login failed: Show the error message from the server
        toast.error(result.message);
      }
    } catch (error) {
      // Handle unexpected errors (network issues, server crashes, etc.)
      toast.error('An unexpected error occurred');
    } finally {
      // Always run this code, whether success or failure
      setLoading(false);  // Hide loading spinner
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <div className="flex justify-center mb-4">
            <div className="p-3 bg-gradient-to-r from-green-500 to-green-400 rounded-full">
              <GraduationCap className="w-8 h-8 text-white" />
            </div>
          </div>
          <h2 className="font-poppins text-3xl font-bold text-gray-900 mb-2">
            Welcome Back!
          </h2>
          <p className="text-gray-600">
            Sign in to access your student portal
          </p>
        </div>

        <div className="card">
          <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
            <div className="form-group">
              <label htmlFor="email" className="form-label">
                <Mail className="w-4 h-4 inline mr-2" />
                Email Address
              </label>
              <input
                id="email"
                type="email"
                className={`form-input ${errors.email ? 'error' : ''}`}
                placeholder="Enter your email"
                {...register('email', {
                  required: 'Email is required',
                  pattern: {
                    value: /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
                    message: 'Please enter a valid email address'
                  }
                })}
              />
              {errors.email && (
                <span className="form-error">{errors.email.message}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="password" className="form-label">
                <Lock className="w-4 h-4 inline mr-2" />
                Password
              </label>
              <input
                id="password"
                type="password"
                className={`form-input ${errors.password ? 'error' : ''}`}
                placeholder="Enter your password"
                {...register('password', {
                  required: 'Password is required',
                  minLength: {
                    value: 6,
                    message: 'Password must be at least 6 characters'
                  }
                })}
              />
              {errors.password && (
                <span className="form-error">{errors.password.message}</span>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary w-full"
            >
              {loading ? (
                <LoadingSpinner size="sm" />
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  Sign In
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Don't have an account?{' '}
              <Link
                to="/register"
                className="font-medium text-green-600 hover:text-green-500 transition-colors"
              >
                Create one here
              </Link>
            </p>
          </div>
        </div>

        <div className="text-center">
          <div className="bg-gradient-to-r from-green-100 to-green-50 rounded-lg p-4 mt-6">
            <p className="text-sm font-medium text-gray-700 mb-2">Demo Accounts</p>
            <div className="text-xs text-gray-600 space-y-1">
              <div>👨‍🎓 Student: john.doe@bigbrain.edu / student123</div>
              <div>👨‍💼 Admin: admin@bigbrain.edu / Admin123!</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;