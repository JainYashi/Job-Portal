import { Navigate, Outlet } from "react-router-dom"
import useAuth from "../../hooks/useAuth"
// import Spinner from "../ui/Spinner"

const ProtectedRoute = ({ role }) => {
  const { isAuthenticated, role: userRole } = useAuth()

  // Not logged in → redirect to login
  if (!isAuthenticated) {
    return <Navigate to="/auth/login" replace />
  }

  // Wrong role → redirect to home
  if (role && userRole !== role) {
    return <Navigate to="/" replace />
  }
  

  // All good → render the child route
  return <Outlet />
}

export default ProtectedRoute