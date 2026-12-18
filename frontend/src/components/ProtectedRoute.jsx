import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loader2 } from 'lucide-react';

export const ProtectedRoute = ({ children, roles = [] }) => {
  const { user, token, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-slate-300">
        <Loader2 className="w-8 h-8 animate-spin text-brand-500 mb-3" />
        <p className="text-sm">Verifying authentication session...</p>
      </div>
    );
  }

  if (!token || !user) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />;
  }

  if (roles.length > 0 && !roles.includes(user.role)) {
    // If admin is allowed to access staff routes
    if (roles.includes('staff') && user.role === 'admin') {
      return children;
    }

    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-center p-6">
        <div className="max-w-md bg-slate-900 border border-red-500/20 rounded-2xl p-8 shadow-2xl">
          <div className="w-12 h-12 bg-red-500/10 text-red-400 rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
            !
          </div>
          <h2 className="text-xl font-bold text-white mb-2">Access Restricted</h2>
          <p className="text-slate-400 text-sm mb-6">
            Your current account role (<span className="text-brand-400 font-semibold uppercase">{user.role}</span>) does not have permission to access this area.
          </p>
          <a
            href="/"
            className="inline-block px-5 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-medium text-sm transition"
          >
            Return to Storefront
          </a>
        </div>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
