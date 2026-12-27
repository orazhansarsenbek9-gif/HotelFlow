import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function ProtectedRoute() {
  const { isAuthenticated } = useAuth()
  const { pathname, search, hash } = useLocation()
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace state={{ from: pathname + search + hash }} />
}
