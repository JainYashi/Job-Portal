import { Link, useLocation, useNavigate } from "react-router-dom"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useDispatch } from "react-redux"
import {
  IconLayoutGrid,
  IconBookmark,
  IconFileText,
  IconUser,
  IconBell,
  IconLogout,
  IconBriefcase,
  IconLayoutDashboard,
  IconPlus,
  IconUsers,
  IconChartBar,
  IconFlag,
} from "@tabler/icons-react"
import { clearCredentials } from "../../features/auth/authSlice"
import useAuth from "../../hooks/useAuth"
import { logout } from "../../services/auth.service"
import { getNotifications } from "../../services/notification.service"
import toast from "react-hot-toast"

const Sidebar = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const queryClient = useQueryClient()
  const { user, isCandidate, isRecruiter, isAdmin } = useAuth()

  // Unread notification count
  const { data: notifData } = useQuery({
    queryKey: ["notifications", "unread"],
    queryFn: () => getNotifications({ read: false, limit: 1 }),
    // refetchInterval: 60 * 1000,
  })
  const unreadCount = notifData?.data?.unreadCount || 0

  const { mutate: handleLogout } = useMutation({
    mutationFn: logout,
    onSuccess: () => {
      dispatch(clearCredentials())
      queryClient.clear()
      toast.success("Logged out successfully")
      navigate("/auth/login")
    },
    onError: () => {
      dispatch(clearCredentials())
      queryClient.clear()
      navigate("/auth/login")
    },
  })

  // Nav items per role
  const candidateNav = [
    { label: "Feed", to: "/feed", icon: <IconLayoutGrid size={17} /> },
    { label: "Saved Jobs", to: "/saved", icon: <IconBookmark size={17} /> },
    { label: "Applications", to: "/applications", icon: <IconFileText size={17} /> },
    { label: "Profile", to: "/profile", icon: <IconUser size={17} /> },
  ]

  const recruiterNav = [
    { label: "Dashboard", to: "/recruiter/dashboard", icon: <IconLayoutDashboard size={17} /> },
    { label: "My Jobs", to: "/recruiter/jobs", icon: <IconBriefcase size={17} /> },
    { label: "Post a Job", to: "/recruiter/jobs/new", icon: <IconPlus size={17} /> },
  ]

  const adminNav = [
    { label: "Analytics", to: "/admin/dashboard", icon: <IconChartBar size={17} /> },
    { label: "Recruiters", to: "/admin/recruiters", icon: <IconUsers size={17} /> },
    { label: "Jobs", to: "/admin/jobs", icon: <IconBriefcase size={17} /> },
    { label: "Users", to: "/admin/users", icon: <IconUser size={17} /> },
    { label: "Reports", to: "/admin/reports", icon: <IconFlag size={17} /> },
  ]

  const navItems = isCandidate
    ? candidateNav
    : isRecruiter
    ? recruiterNav
    : adminNav

  const isActive = (path) => location.pathname === path

  return (
    <div
      style={{
        width: "220px",
        flexShrink: 0,
        position: "sticky",
        top: "70px",
        height: "calc(100vh - 70px)",
        overflowY: "auto",
      }}
    >
      <div
        style={{
          background: "white",
          border: "1px solid #e5e7eb",
          borderRadius: "12px",
          padding: "14px",
          height: "100%",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* User info */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            padding: "4px 4px 14px",
            borderBottom: "1px solid #f3f4f6",
            marginBottom: "8px",
          }}
        >
          <div
            style={{
              width: "36px",
              height: "36px",
              borderRadius: "50%",
              background: "#111827",
              color: "white",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "14px",
              fontWeight: 500,
              flexShrink: 0,
            }}
          >
            {user?.name?.charAt(0)?.toUpperCase() || "U"}
          </div>
          <div style={{ minWidth: 0 }}>
            <p
              style={{
                fontSize: "13px",
                fontWeight: 500,
                color: "#111827",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {user?.name}
            </p>
            <p
              style={{
                fontSize: "11px",
                color: "#9ca3af",
                textTransform: "capitalize",
              }}
            >
              {user?.role === "user" ? "Candidate" : user?.role}
            </p>
          </div>
        </div>

        {/* Nav links */}
        <div style={{ flex: 1 }}>
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                padding: "9px 10px",
                borderRadius: "8px",
                fontSize: "13px",
                textDecoration: "none",
                marginBottom: "2px",
                background: isActive(item.to) ? "#f3f4f6" : "transparent",
                color: isActive(item.to) ? "#111827" : "#6b7280",
                fontWeight: isActive(item.to) ? 500 : 400,
                transition: "all 0.15s",
              }}
              onMouseEnter={(e) => {
                if (!isActive(item.to)) {
                  e.currentTarget.style.background = "#f9fafb"
                  e.currentTarget.style.color = "#374151"
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive(item.to)) {
                  e.currentTarget.style.background = "transparent"
                  e.currentTarget.style.color = "#6b7280"
                }
              }}
            >
              <span
                style={{
                  color: isActive(item.to) ? "#111827" : "#9ca3af",
                }}
              >
                {item.icon}
              </span>
              {item.label}
            </Link>
          ))}

          {/* Notifications — candidate + recruiter */}
          {!isAdmin && (
            <Link
              to="/notifications"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                padding: "9px 10px",
                borderRadius: "8px",
                fontSize: "13px",
                textDecoration: "none",
                marginBottom: "2px",
                background: isActive("/notifications")
                  ? "#f3f4f6"
                  : "transparent",
                color: isActive("/notifications")
                  ? "#111827"
                  : "#6b7280",
                fontWeight: isActive("/notifications") ? 500 : 400,
                position: "relative",
              }}
            >
              <span
                style={{
                  color: isActive("/notifications")
                    ? "#111827"
                    : "#9ca3af",
                }}
              >
                <IconBell size={17} />
              </span>
              Notifications
              {unreadCount > 0 && (
                <span
                  style={{
                    marginLeft: "auto",
                    background: "#ef4444",
                    color: "white",
                    fontSize: "10px",
                    fontWeight: 600,
                    padding: "1px 6px",
                    borderRadius: "99px",
                    minWidth: "18px",
                    textAlign: "center",
                  }}
                >
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </Link>
          )}
        </div>

        {/* Divider + Logout */}
        <div
          style={{
            borderTop: "1px solid #f3f4f6",
            paddingTop: "8px",
            marginTop: "8px",
          }}
        >
          <button
            onClick={() => handleLogout()}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: "9px 10px",
              borderRadius: "8px",
              fontSize: "13px",
              color: "#ef4444",
              background: "none",
              border: "none",
              cursor: "pointer",
              width: "100%",
              textAlign: "left",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.background = "#fef2f2")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.background = "none")
            }
          >
            <IconLogout size={17} />
            Logout
          </button>
        </div>
      </div>
    </div>
  )
}

export default Sidebar