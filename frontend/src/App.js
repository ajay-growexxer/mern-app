import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import Layout from './components/Layout/Layout';
import ProtectedRoute from './components/Auth/ProtectedRoute';
import PublicRoute from './components/Auth/PublicRoute';

// Pages
import Home from './pages/Home/Home';
import Login from './pages/Auth/Login/Login';
import Register from './pages/Auth/Register/Register';
import TestAuth from './pages/Auth/TestAuth/TestAuth';
import Dashboard from './pages/Dashboard/Dashboard';
import FeedDetail from './pages/FeedDetail/FeedDetail';
import CreateFeed from './pages/CreateFeed/CreateFeed';
import EditFeed from './pages/EditFeed/EditFeed';
import MyFeeds from './pages/MyFeeds/MyFeeds';
import Profile from './pages/Profile/Profile';
import NotFound from './pages/NotFound/NotFound';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <div className="App">
          <Routes>
            {/* Public routes */}
            <Route path="/" element={
              <ProtectedRoute>
                <Layout>
                  <Home />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/login" element={
              <PublicRoute redirectTo="/dashboard">
                <Login />
              </PublicRoute>
            } />
            <Route path="/register" element={
              <PublicRoute redirectTo="/dashboard">
                <Register />
              </PublicRoute>
            } />
            <Route path="/feed/:id" element={
              <ProtectedRoute>
                <Layout>
                  <FeedDetail />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/test-auth" element={
              <Layout>
                <TestAuth />
              </Layout>
            } />

            {/* Protected routes */}
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <Layout>
                  <Dashboard />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/create-feed" element={
              <ProtectedRoute>
                <Layout>
                  <CreateFeed />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/edit-feed/:id" element={
              <ProtectedRoute>
                <Layout>
                  <EditFeed />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/my-feeds" element={
              <ProtectedRoute>
                <Layout>
                  <MyFeeds />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/profile" element={
              <ProtectedRoute>
                <Layout>
                  <Profile />
                </Layout>
              </ProtectedRoute>
            } />

            {/* 404 route */}
            <Route path="*" element={
              <Layout>
                <NotFound />
              </Layout>
            } />
          </Routes>
        </div>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
