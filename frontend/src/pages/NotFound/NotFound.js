import React from 'react';
import { Link } from 'react-router-dom';
import Button from '../../components/UI/Button/Button';

const NotFound = () => {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
      <div className="container">
        <div className="text-center">
          <div className="mb-8">
            <svg className="w-64 h-64 mx-auto text-gray-300 dark:text-gray-600" viewBox="0 0 404 404" fill="none">
              <path
                d="M0 0h404v404H0z"
                fill="currentColor"
                fillOpacity="0.1"
              />
              <path
                d="M123 123h158v158H123z"
                fill="currentColor"
                fillOpacity="0.2"
              />
              <path
                d="M123 123h158v158H123z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M123 123h158v158H123z"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="5,5"
              />
            </svg>
          </div>

          <div className="max-w-md mx-auto">
            <h1 className="text-8xl font-bold text-gray-900 dark:text-white mb-4">404</h1>
            <h2 className="text-3xl font-semibold text-gray-700 dark:text-gray-300 mb-4">Page Not Found</h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 mb-8">
              Sorry, we couldn't find the page you're looking for.
              It might have been moved, deleted, or doesn't exist.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button as={Link} to="/" variant="primary" size="lg">
                Go Home
              </Button>
              <Button as={Link} to="/dashboard" variant="ghost" size="lg">
                Dashboard
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
