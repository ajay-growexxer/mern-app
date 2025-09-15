import React from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import Button from '../../../components/UI/Button/Button';
import { useNavigate } from 'react-router-dom';

const TestAuth = () => {
  const { isAuthenticated, isLoading, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
      <div className="container">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
              Authentication Test
            </h1>

            <div className="space-y-4">
              <div className="p-4 bg-gray-100 dark:bg-gray-700 rounded-lg">
                <h2 className="font-semibold text-gray-900 dark:text-white mb-2">Status:</h2>
                <p className="text-gray-600 dark:text-gray-300">
                  {isAuthenticated ? '✅ Authenticated' : '❌ Not Authenticated'}
                </p>
              </div>

              {user && (
                <div className="p-4 bg-green-100 dark:bg-green-900/20 rounded-lg">
                  <h2 className="font-semibold text-gray-900 dark:text-white mb-2">User Info:</h2>
                  <p className="text-gray-600 dark:text-gray-300">Name: {user.name}</p>
                  <p className="text-gray-600 dark:text-gray-300">Email: {user.email}</p>
                </div>
              )}

              <div className="p-4 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
                <h2 className="font-semibold text-gray-900 dark:text-white mb-2">Token Info:</h2>
                <p className="text-gray-600 dark:text-gray-300">
                  Token: {localStorage.getItem('token') ? 'Present' : 'Not Present'}
                </p>
              </div>

              <div className="flex space-x-4">
                <Button onClick={() => navigate('/dashboard')}>
                  Go to Dashboard
                </Button>
                <Button onClick={() => navigate('/my-feeds')}>
                  Go to My Feeds
                </Button>
                {isAuthenticated && (
                  <Button onClick={handleLogout} variant="danger">
                    Logout
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestAuth;
