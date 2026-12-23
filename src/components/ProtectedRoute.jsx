import { Navigate, useLocation } from 'react-router-dom'
import { useAuthStore, homeFor } from '../store/authStore'

export default function ProtectedRoute({ roles, children }) {
  const token = useAuthStore((s) => s.token)
  const user = useAuthStore((s) => s.user)
  const location = useLocation()

  if (!token || !user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={homeFor(user.role)} replace />
  }
  return children
}
