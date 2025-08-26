import React, { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { Database, RefreshCw, Check, AlertCircle, Shield } from 'lucide-react';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { useAuth } from '../contexts/AuthContext';

const Setup = () => {
  const { user, loading: authLoading } = useAuth();
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    fetchStatus();
  }, []);

  const fetchStatus = async () => {
    try {
      setLoading(true);
      const response = await api.get('/setup/status');
      setStatus(response.data.status);
    } catch (error) {
      toast.error('Failed to fetch database status');
    } finally {
      setLoading(false);
    }
  };

  const seedCourses = async () => {
    try {
      setSeeding(true);
      const response = await api.post('/setup/create-courses');
      toast.success(`✅ ${response.data.message} - Go to Courses page to see them!`);
      await fetchStatus(); // Refresh status
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to seed courses');
    } finally {
      setSeeding(false);
    }
  };

  // Show loading spinner while checking authentication
  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // Only allow admin users to access this page
  if (!user || user.role !== 'admin') {
    return (
      <div className="container mx-auto py-8 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="bg-gradient-to-r from-red-500 to-red-400 rounded-xl p-6 mb-8 text-white">
            <h1 className="font-poppins text-3xl font-bold mb-2 flex items-center gap-3">
              <Shield className="w-8 h-8" />
              Access Denied
            </h1>
            <p className="text-red-100">
              This page is only available to administrators
            </p>
          </div>
          
          <div className="card">
            <div className="text-center py-8">
              <Shield className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-700 mb-2">Admin Access Required</h2>
              <p className="text-gray-600 mb-6">
                The Database Setup page is restricted to administrators only. 
                Students can browse and enroll in courses via the Courses page.
              </p>
              <a 
                href="/courses"
                className="btn btn-primary"
              >
                Go to Courses
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-gradient-to-r from-green-500 to-green-400 rounded-xl p-6 mb-8 text-white">
          <h1 className="font-poppins text-3xl font-bold mb-2">Database Setup</h1>
          <p className="text-green-100">
            Initialize your Student Registration App with sample data
          </p>
        </div>

        <div className="card mb-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Database className="w-5 h-5" />
            Database Status
          </h2>
          
          {status && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{status.users}</div>
                <div className="text-sm text-blue-600">Total Users</div>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <div className="text-2xl font-bold text-green-600">{status.activeCourses || status.courses}</div>
                <div className="text-sm text-green-600">Active Courses</div>
              </div>
              <div className="bg-purple-50 p-4 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">{status.admins}</div>
                <div className="text-sm text-purple-600">Admin Users</div>
              </div>
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={fetchStatus}
              disabled={loading}
              className="btn btn-secondary"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh Status
            </button>
          </div>
        </div>

        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Course Setup</h2>
          
          {(status?.activeCourses || status?.courses) === 0 ? (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
              <div className="flex items-center gap-2 text-yellow-800">
                <AlertCircle className="w-5 h-5" />
                <span className="font-medium">No courses found!</span>
              </div>
              <p className="text-yellow-700 mt-1">
                Your database needs to be seeded with sample courses for students to enroll in.
              </p>
            </div>
          ) : (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
              <div className="flex items-center gap-2 text-green-800">
                <Check className="w-5 h-5" />
                <span className="font-medium">Courses are available!</span>
              </div>
              <p className="text-green-700 mt-1">
                Students can browse and enroll in {status?.activeCourses || status?.courses} available courses.
              </p>
            </div>
          )}

          <div className="space-y-4">
            <p className="text-gray-600">
              Click the button below to create fun sample courses including:
            </p>
            <ul className="text-sm text-gray-600 space-y-1 ml-4">
              <li>• 🧦 Advanced Sock Pairing Theory</li>
              <li>• 🦆 Rubber Duck Debugging Psychology</li>
              <li>• 🐱 Internet Cat Video Analysis</li>
              <li>• 🍕 The Physics of Pizza Delivery</li>
              <li>• ⏰ Professional Procrastination Techniques</li>
              <li>• 📶 WiFi Password Archaeology</li>
              <li>• 🪴 Conversational Botany with Houseplants</li>
              <li>• 🍿 Advanced Midnight Snacking Strategies</li>
            </ul>

            <button
              onClick={seedCourses}
              disabled={seeding}
              className="btn btn-primary w-full"
            >
              {seeding ? (
                <>
                  <LoadingSpinner size="sm" />
                  Creating Courses...
                </>
              ) : (
                <>
                  <Database className="w-4 h-4" />
                  {(status?.activeCourses || status?.courses) > 0 ? 'Reset & Create Sample Courses' : 'Create Sample Courses'}
                </>
              )}
            </button>
          </div>
        </div>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-500">
            💡 Tip: After creating courses, students can browse and enroll via the Courses page
          </p>
        </div>
      </div>
    </div>
  );
};

export default Setup;