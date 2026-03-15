import { Navigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'

/**
 * Guards a route behind authentication and an optional role check.
 *
 * @param {string}   requiredRole  - 'admin' | 'manager' (optional)
 * @param {ReactNode} children     - content to render if access is granted
 */
export default function ProtectedRoute({ requiredRole, children }) {
  const user = useAuthStore((state) => state.user)
  const accessToken = useAuthStore((state) => state.accessToken)

  // Not authenticated — send to login
  if (!accessToken || !user) {
    return <Navigate to="/login" replace />
  }

  // Wrong role — redirect to the appropriate dashboard
  if (requiredRole && user.role !== requiredRole) {
    if (user.role === 'admin') return <Navigate to="/admin" replace />
    if (user.role === 'manager') return <Navigate to="/manager" replace />
    return <Navigate to="/login" replace />
  }

  return children
}
