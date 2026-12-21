import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, allowedRoles = [] }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
      </div>
    );
  }

  if (!user) {
    const loginMap = {
      admin: '/admin/login',
      host: '/host/login',
      attendee: '/attendee/login'
    };
    const target = allowedRoles.length === 1 ? loginMap[allowedRoles[0]] : '/attendee/login';
    return <Navigate to={target} state={{ from: location.pathname }} replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    const dashMap = {
      admin: '/admin/dashboard',
      host: '/host/dashboard',
      attendee: '/attendee/dashboard'
    };
    return <Navigate to={dashMap[user.role] || '/'} replace />;
  }

  return children;
}
