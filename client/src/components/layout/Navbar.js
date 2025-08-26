/**
 * NAVIGATION BAR COMPONENT
 * 
 * This component provides the main navigation for authenticated users in Big Brain University.
 * 
 * Key Learning Concepts for Web Development Students:
 * - Conditional rendering based on user authentication state
 * - Role-based access control (different menus for admin vs student)
 * - React Router integration for navigation
 * - Responsive design (mobile vs desktop navigation)
 * - Component composition and reusability
 * - State management through context
 * 
 * This demonstrates important patterns like:
 * - Early returns for conditional component rendering
 * - Dynamic CSS classes based on application state
 * - Event handling and side effects
 * - Destructuring props and context values
 */

import React from 'react';
import { Link, useLocation } from 'react-router-dom';     // React Router for navigation
import { useAuth } from '../../contexts/AuthContext';      // Authentication context
// Import icon components from Lucide React (popular icon library)
import { 
  BookOpen,      // Course-related pages
  User,          // Profile page
  Settings,      // Settings/configuration
  LogOut,        // Logout action
  GraduationCap, // University branding
  Users,         // Admin user management
  Home,          // Dashboard/home page
  Database       // Setup/admin tools
} from 'lucide-react';

const Navbar = () => {
  // CONTEXT AND ROUTING HOOKS
  const { user, logout } = useAuth();        // Get current user and logout function
  const location = useLocation();            // Get current route information

  /**
   * HELPER FUNCTION: Check if current route is active
   * 
   * This is used to highlight the current page in the navigation.
   * For Students: This shows how to create utility functions within components
   */
  const isActive = (path) => location.pathname === path;

  /**
   * EVENT HANDLER: Handle logout action
   * 
   * For Students: This shows how to create event handlers that call context methods
   */
  const handleLogout = () => {
    logout();  // This will clear user data and redirect to login
  };

  // CONDITIONAL RENDERING: Don't show navbar if user is not logged in
  // This is a common React pattern - early return prevents rendering
  if (!user) return null;

  return (
    <nav className="bg-white shadow-lg border-b border-gray-200">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-8 h-8 text-green-600" />
            <span className="font-poppins font-bold text-xl text-gray-800">
              Big Brain University
            </span>
          </div>

          <div className="hidden md:flex items-center gap-6">
            <Link
              to="/dashboard"
              className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
                isActive('/dashboard')
                  ? 'bg-green-100 text-green-700'
                  : 'text-gray-600 hover:text-green-600 hover:bg-green-50'
              }`}
            >
              <Home className="w-4 h-4" />
              Dashboard
            </Link>

            {user.role === 'student' && (
              <Link
                to="/courses"
                className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
                  isActive('/courses')
                    ? 'bg-green-100 text-green-700'
                    : 'text-gray-600 hover:text-green-600 hover:bg-green-50'
                }`}
              >
                <BookOpen className="w-4 h-4" />
                Courses
              </Link>
            )}

            {user.role === 'admin' && (
              <Link
                to="/admin"
                className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
                  isActive('/admin')
                    ? 'bg-green-100 text-green-700'
                    : 'text-gray-600 hover:text-green-600 hover:bg-green-50'
                }`}
              >
                <Users className="w-4 h-4" />
                Admin
              </Link>
            )}

            <Link
              to="/profile"
              className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
                isActive('/profile')
                  ? 'bg-green-100 text-green-700'
                  : 'text-gray-600 hover:text-green-600 hover:bg-green-50'
              }`}
            >
              <User className="w-4 h-4" />
              Profile
            </Link>

            <Link
              to="/setup"
              className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
                isActive('/setup')
                  ? 'bg-green-100 text-green-700'
                  : 'text-gray-600 hover:text-green-600 hover:bg-green-50'
              }`}
            >
              <Database className="w-4 h-4" />
              Setup
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:flex flex-col items-end">
              <span className="text-sm font-medium text-gray-700">
                {user.firstName} {user.lastName}
              </span>
              <span className="text-xs text-gray-500 capitalize">
                {user.role}
                {user.studentId && ` • ${user.studentId}`}
              </span>
            </div>

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-3 py-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden md:inline">Logout</span>
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        <div className="md:hidden border-t border-gray-200 py-2">
          <div className="flex flex-wrap gap-2">
            <Link
              to="/dashboard"
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                isActive('/dashboard')
                  ? 'bg-green-100 text-green-700'
                  : 'text-gray-600 hover:text-green-600 hover:bg-green-50'
              }`}
            >
              <Home className="w-4 h-4" />
              Dashboard
            </Link>

            {user.role === 'student' && (
              <Link
                to="/courses"
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                  isActive('/courses')
                    ? 'bg-green-100 text-green-700'
                    : 'text-gray-600 hover:text-green-600 hover:bg-green-50'
                }`}
              >
                <BookOpen className="w-4 h-4" />
                Courses
              </Link>
            )}

            {user.role === 'admin' && (
              <Link
                to="/admin"
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                  isActive('/admin')
                    ? 'bg-green-100 text-green-700'
                    : 'text-gray-600 hover:text-green-600 hover:bg-green-50'
                }`}
              >
                <Users className="w-4 h-4" />
                Admin
              </Link>
            )}

            <Link
              to="/profile"
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                isActive('/profile')
                  ? 'bg-green-100 text-green-700'
                  : 'text-gray-600 hover:text-green-600 hover:bg-green-50'
              }`}
            >
              <User className="w-4 h-4" />
              Profile
            </Link>

            <Link
              to="/setup"
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                isActive('/setup')
                  ? 'bg-green-100 text-green-700'
                  : 'text-gray-600 hover:text-green-600 hover:bg-green-50'
              }`}
            >
              <Database className="w-4 h-4" />
              Setup
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;