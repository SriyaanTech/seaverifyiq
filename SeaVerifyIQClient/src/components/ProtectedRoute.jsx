import { Navigate } from 'react-router-dom';

export default function ProtectedRoute({ children, allowedRoles }) {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user'));

  // 1. If not logged in, kick them back to login page
  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  // 2. If logged in but trying to access a dashboard they don't belong to
  // (e.g., a seafarer trying to access /admin/dashboard)
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Send them to their own correct dashboard fallback
    return <Navigate to={`/${user.role}/dashboard`} replace />;
  }

  // 3. Everything matches, render the component
  return children;
}