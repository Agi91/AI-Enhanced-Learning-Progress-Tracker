import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, requiredRole }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="flex justify-center items-center h-screen font-semibold">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Admin access check
  if (requiredRole === 'admin' && user.role !== 'admin') {
    return <Navigate to="/student/dashboard" replace />;
  }

  // Student access check
  if (requiredRole === 'student') {
    if (user.role !== 'student') {
      return <Navigate to="/admin/overview" replace />;
    }
    // Also check if they are allowed (approved by admin)
    // In our backend auth/me returns is_allowed
    if (!user.is_allowed) {
      return (
        <div className="flex h-screen flex-col items-center justify-center bg-slate-50 p-6 text-center">
          <div className="glass-panel p-8 rounded-2xl max-w-md w-full">
            <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-yellow-500 to-red-500 mb-4">Pending Approval</h2>
            <p className="text-slate-600">Your account is created but pending administrator approval. Please check back later.</p>
            <button 
              className="mt-6 w-full py-2 bg-slate-200 hover:bg-slate-300 rounded font-semibold text-slate-700 transition"
              onClick={() => {
                localStorage.removeItem('token');
                window.location.href = '/login';
              }}
            >
              Sign out
            </button>
          </div>
        </div>
      );
    }
  }

  return children;
};

export default ProtectedRoute;
