import { useSelector } from "react-redux"
import {
  selectCurrentUser,
  selectIsAuthenticated,
  selectRole,
  selectAccessToken,
} from "../features/auth/authSlice"

const useAuth = () => {
  const user = useSelector(selectCurrentUser)
  const isAuthenticated = useSelector(selectIsAuthenticated)
  const role = useSelector(selectRole)
  const accessToken = useSelector(selectAccessToken)

  return {
    user,
    isAuthenticated,
    role,
    accessToken,
    isCandidate: role === "user",
    isRecruiter: role === "recruiter",
    isAdmin: role === "admin",
  }
}

export default useAuth