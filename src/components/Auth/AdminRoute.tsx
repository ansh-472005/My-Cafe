import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, loading, isAdmin } = useAuth();

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#FDFCF8]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#4A2C1D]"></div>
      </div>
    );
  }

  return user && isAdmin ? <>{children}</> : <Navigate to="/" />;
}
