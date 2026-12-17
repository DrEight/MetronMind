import { Navigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'

/**
 * Guards a route behind authentication, forced password change, and optional role check.
 *
 * @param {string}    requiredRole         - 'admin' | 'manager' | 'user' (optional)
 * @param {boolean}   allowPasswordChange  - true only for /change-password route
 * @param {ReactNode} children             - content to render if access is granted
 */
export default function ProtectedRoute({
  requiredRole,
  allowPasswordChange = false,
  children,
}) {
  const user = useAuthStore((state) => state.user)
  const accessToken = useAuthStore((state) => state.accessToken)

  // Not authenticated — send to login
  if (!accessToken || !user) {
    return <Navigate to="/login" replace />
  }

  // Mandatory password change on first login
  if (user.must_change_password && !allowPasswordChange) {
    return <Navigate to="/change-password" replace />
  }

  // Wrong role — redirect to the user's dashboard
  if (requiredRole && user.role !== requiredRole) {
    if (['admin', 'manager', 'user'].includes(user.role)) {
      return <Navigate to="/dashboard" replace />
    }
    return <Navigate to="/login" replace />
  }

  return children
}
