import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';

/**
 * Route guard enforcing authentication and role-based access control.
 * Redirects unauthenticated users to /login and blocks cross-role route access.
 */
export default function ProtectedRoute({ allowedRoles, children }) {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const fallbackPath = user.role === 'staff' ? '/staff' : '/dashboard';
    return <Navigate to={fallbackPath} replace />;
  }

  return children;
}
