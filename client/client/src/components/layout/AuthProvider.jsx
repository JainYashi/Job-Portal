import { useState, useEffect } from "react"
import { useDispatch } from "react-redux"
import axios from "axios"
import { setCredentials, clearCredentials } from "../../features/auth/authSlice"
import { connectSocket,disconnectSocket } from "../../socket/socketService"

const AuthProvider = ({ children }) => {
  // Three states:
  // true  → still checking auth (show spinner)
  // false → check complete (render app)
  const [isChecking, setIsChecking] = useState(true)
  const dispatch = useDispatch()

  useEffect(() => {
    const restoreSession = async () => {
      try {
        // Call refresh endpoint directly with axios
        // NOT the api instance — that would cause infinite loop
        // because api interceptor also calls refresh on 401
        const response = await axios.post(
          `${import.meta.env.VITE_API_URL}/auth/refresh`,
          {},
          { withCredentials: true }  // sends the httpOnly cookie
        )

        const { accessToken, user, recruiter, admin } =
          response.data.data

        // Normalize — backend returns different key per role
        const currentUser = user || recruiter || admin

        if (currentUser && accessToken) {
          dispatch(
            setCredentials({
              user: currentUser,
              accessToken,
              role: currentUser.role,
            })
          )
          connectSocket(accessToken)
        }
      } catch (error) {
        // Refresh failed → no valid session → clear state
        // This is normal for users who have never logged in
        // or whose refresh token has expired
        dispatch(clearCredentials())
        disconnectSocket()
      } finally {
        // Always set isChecking false
        // whether restore succeeded or failed
        setIsChecking(false)
      }
    }

    restoreSession()
  }, [dispatch])

  // Show full-page spinner while checking
  if (isChecking) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f9fafb",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <div
            style={{
              width: "32px",
              height: "32px",
              borderRadius: "50%",
              border: "2px solid #e5e7eb",
              borderTopColor: "#111827",
              animation: "spin 0.8s linear infinite",
            }}
          />
          <p style={{ fontSize: "13px", color: "#9ca3af" }}>
            Loading...
          </p>
        </div>
        <style>{`
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    )
  }

  // Auth check complete — render the app
  return children
}

export default AuthProvider