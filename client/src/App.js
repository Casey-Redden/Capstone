/**
 * Student Registration App - Main React Application Component
 * 
 * This is the root component that sets up the entire frontend application.
 * It manages:
 * - Client-side routing with React Router
 * - Authentication context and protected routes
 * - Global UI components (navbar, footer, notifications)
 * - Route protection based on authentication and user roles
 */

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast'; // Global notification system

// Authentication context for managing user state across the app
import { AuthProvider } from './contexts/AuthContext';
import { useAuth } from './contexts/AuthContext';

// Layout components
import Navbar from './components/layout/Navbar';     // Top navigation with role-based menu items
import Footer from './components/layout/Footer';     // Bottom footer component

// Page components
import Login from './pages/Login';                   // User login page
import Register from './pages/Register';             // User registration page
import Dashboard from './pages/Dashboard';           // Student dashboard
import Profile from './pages/Profile';               // User profile management
import Courses from './pages/Courses';               // Course catalog and enrollment
import AdminDashboard from './pages/AdminDashboard'; // Admin dashboard for system management
import Setup from './pages/Setup';                   // Database setup and seeding

// UI components
import LoadingSpinner from './components/ui/LoadingSpinner'; // Loading indicator

/**
 * ProtectedRoute Component
 * 
 * This higher-order component wraps protected pages and handles:
 * - Authentication verification (redirects to login if not authenticated)
 * - Role-based access control (admin-only pages)
 * - Loading states during authentication checks
 * 
 * @param {React.ReactNode} children - The component to render if access is granted
 * @param {boolean} requireAdmin - Whether the route requires admin privileges
 */
function ProtectedRoute({ children, requireAdmin = false }) {
  const { user, loading } = useAuth();

  // Show loading spinner while authentication status is being determined
  if (loading) {
    return <LoadingSpinner />;
  }

  // Redirect to login if user is not authenticated
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Redirect non-admin users away from admin-only routes
  if (requireAdmin && user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  // User is authenticated and has required permissions
  return children;
}

/**
 * PublicRoute Component
 * 
 * This component handles routes that should only be accessible to non-authenticated users
 * (like login and register pages). It redirects authenticated users to the dashboard.
 * 
 * @param {React.ReactNode} children - The component to render for non-authenticated users
 */
function PublicRoute({ children }) {
  const { user, loading } = useAuth();

  // Show loading spinner while checking authentication status
  if (loading) {
    return <LoadingSpinner />;
  }

  // Redirect authenticated users to dashboard (prevents accessing login/register when already logged in)
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  // User is not authenticated, show the public page
  return children;
}

/**
 * AppContent Component
 * 
 * This component contains the main application layout and routing logic.
 * It must be rendered inside the AuthProvider to access authentication context.
 */
function AppContent() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navigation bar - only shown when user is authenticated */}
      <Navbar />
      
      {/* Main content area - flex-1 makes it fill remaining space */}
      <main className="flex-1">
        <Routes>
          {/* Root path redirects to dashboard */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          
          {/* Public routes - only accessible when not authenticated */}
          <Route 
            path="/login" 
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            } 
          />
          <Route 
            path="/register" 
            element={
              <PublicRoute>
                <Register />
              </PublicRoute>
            } 
          />
          
          {/* Protected routes - require authentication */}
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                {/* Role-based dashboard rendering: Admin sees AdminDashboard, Students see Dashboard */}
                {user?.role === 'admin' ? <AdminDashboard /> : <Dashboard />}
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/profile" 
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/courses" 
            element={
              <ProtectedRoute>
                <Courses />
              </ProtectedRoute>
            } 
          />
          
          {/* Admin-only routes - require admin role */}
          <Route 
            path="/admin" 
            element={
              <ProtectedRoute requireAdmin>
                <AdminDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/setup" 
            element={
              <ProtectedRoute>
                <Setup />
              </ProtectedRoute>
            } 
          />
        </Routes>
      </main>
      
      {/* Footer - always shown */}
      <Footer />
      
      {/* Global notification system for user feedback */}
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,        // Show notifications for 4 seconds
          style: {
            background: '#363636', // Dark background
            color: '#fff',         // White text
          },
        }}
      />
    </div>
  );
}

/**
 * App Component - Root Application Component
 * 
 * This is the main component that sets up the application's context providers and routing.
 * The component hierarchy is:
 * 
 * App (Router Setup)
 *   └── AuthProvider (Authentication Context)
 *       └── AppContent (Main App Layout and Routes)
 *           ├── Navbar (Navigation)
 *           ├── Main Content (Route-based pages)
 *           ├── Footer
 *           └── Toaster (Global notifications)
 */
function App() {
  return (
    <Router>
      {/* AuthProvider wraps the entire app to provide authentication context */}
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
}

export default App;