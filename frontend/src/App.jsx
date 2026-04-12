import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

import ProtectedRoute from './components/ProtectedRoute';

// Auth Pages
import Login from './pages/Login';
import Register from './pages/Register';

// Layouts
import StudentLayout from './pages/student/StudentLayout';
import AdminLayout from './pages/admin/AdminLayout';

// Student Pages
import Dashboard from './pages/student/Dashboard';
import StudyPlanner from './pages/student/StudyPlanner';
import ResourceManager from './pages/student/ResourceManager';
import Materials from './pages/student/Materials';
import AttemptQuiz from './pages/student/AttemptQuiz';
import Results from './pages/student/Results';
import Badges from './pages/student/Badges';

// Admin Pages
import Overview from './pages/admin/Overview';
import ManageUsers from './pages/admin/ManageUsers';
import UploadMaterial from './pages/admin/UploadMaterial';
import Announcements from './pages/admin/Announcements';
import ManageContent from './pages/admin/ManageContent';
import Settings from './pages/admin/Settings';
import QuizAnalytics from './pages/admin/QuizAnalytics';

function App() {
  const { loading, user } = useAuth();

  if (loading) {
    return <div className="flex h-screen items-center justify-center font-semibold">Loading App...</div>;
  }

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Student Routes */}
        <Route 
          path="/student" 
          element={
            <ProtectedRoute requiredRole="student">
              <StudentLayout />
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="planner" element={<StudyPlanner />} />
          <Route path="resource-manager/:topicId" element={<ResourceManager />} />
          <Route path="materials" element={<Materials />} />
          <Route path="quiz/:id" element={<AttemptQuiz />} />
          <Route path="results" element={<Results />} />
          <Route path="badges" element={<Badges />} />
        </Route>

        {/* Admin Routes */}
        <Route 
          path="/admin" 
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route path="overview" element={<Overview />} />
          <Route path="users" element={<ManageUsers />} />
          <Route path="upload" element={<UploadMaterial />} />
          <Route path="content" element={<ManageContent />} />
          <Route path="announcements" element={<Announcements />} />
          <Route path="settings" element={<Settings />} />
          <Route path="analytics" element={<QuizAnalytics />} />
        </Route>

        <Route path="/" element={<Navigate to={user ? (user.role === 'admin' ? '/admin/overview' : '/student/dashboard') : '/login'} replace />} />
      </Routes>
    </Router>
  );
}

export default App;
