import React from 'react';
import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading, token } = useSelector((state) => state.auth);

  if (loading) {
    return (
      <div className="flex-center w-full" style={{ minHeight: '100vh' }}>
        <div className="spinner spinner-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated && !token) {
    return <Navigate to="/login" />;
  }

  return children;
};

export default ProtectedRoute;
