import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useDispatch } from "react-redux"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import {
  IconBriefcase,
  IconBell,
  IconChevronDown,
  IconUser,
  IconLogout,
  IconLayoutDashboard,
  IconPlus,
  IconMenu2,
  IconX,
} from "@tabler/icons-react"
import { clearCredentials } from "../../features/auth/authSlice"
import useAuth from "../../hooks/useAuth"
import { logout } from "../../services/auth.service"
import { getNotifications } from "../../services/notification.service"
import toast from "react-hot-toast"
import { disconnectSocket } from "../../socket/socketService"

const Navbar = () => {
  const { user, isAuthenticated, isCandidate, isRecruiter, isAdmin } = useAuth()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const { data: notifData } = useQuery({
    queryKey: ["notifications", "unread"],
    queryFn: () => getNotifications({ read: false, limit: 1 }),
    enabled: isAuthenticated,
    // refetchInterval: 60 * 1000,
  })

  const unreadCount = notifData?.data?.unreadCount || 0
 
  const { mutate: handleLogout } = useMutation({
    mutationFn: logout,
    onSuccess: () => {
      dispatch(clearCredentials())
      disconnectSocket()
      queryClient.clear()
      toast.success("Logged out successfully")
      navigate("/auth/login")
    },
    onError: () => {
      dispatch(clearCredentials())
      disconnectSocket()
      queryClient.clear()
      navigate("/auth/login")
    },
  })

  const getDashboardLink = () => {
    if (isCandidate) return "/feed"
    if (isRecruiter) return "/recruiter/dashboard"
    if (isAdmin) return "/admin/dashboard"
    return "/"
  }

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-gray-100">

      {/* ── Desktop bar ── */}
      <div className="flex items-center justify-between h-14 px-6">

        {/* Logo — left */}
        <Link
          to="/"
          className="flex items-center gap-2 text-gray-900 font-semibold text-sm shrink-0"
        >
          <IconBriefcase size={20} />
          JobPortal
        </Link>

        {/* Nav links + auth — right — desktop only */}
        <div className="hidden md:flex items-center gap-7">

          {/* Nav links */}
          <Link to="/jobs" className="text-sm text-gray-500 hover:text-gray-900">
            Browse Jobs
          </Link>

          {!isAuthenticated && (
            <Link
              to="/auth/recruiter/signup"
              className="text-sm text-gray-500 hover:text-gray-900"
            >
              For Recruiters
            </Link>
          )}

          {isCandidate && (
            <Link to="/feed" className="text-sm text-gray-500 hover:text-gray-900">
              For You
            </Link>
          )}

          {isRecruiter && (
            <>
              <Link
                to="/recruiter/dashboard"
                className="text-sm text-gray-500 hover:text-gray-900"
              >
                Dashboard
              </Link>
              <Link
                to="/recruiter/jobs/new"
                className="text-sm text-gray-500 hover:text-gray-900"
              >
                Post a Job
              </Link>
            </>
          )}

          {isAdmin && (
            <Link
              to="/admin/dashboard"
              className="text-sm text-gray-500 hover:text-gray-900"
            >
              Admin Panel
            </Link>
          )}

          {/* Vertical divider */}
          <div className="w-px h-4 bg-gray-200" />

          {/* Not logged in */}
          {!isAuthenticated && (
            <>
              <Link
                to="/auth/login"
                className="text-sm text-gray-600 hover:text-gray-900"
              >
                Login
              </Link>
              <Link
                to="/auth/signup"
                className="text-sm text-gray-600 hover:text-gray-900"
              >
                Sign up
              </Link>
            </>
          )}

          {/* Logged in */}
          {isAuthenticated && (
            <div className="flex items-center gap-4">

              {/* Bell */}
              <Link
                to="/notifications"
                className="relative text-gray-500 hover:text-gray-900"
              >
                <IconBell size={19} />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-medium rounded-full h-4 w-4 flex items-center justify-center">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </Link>

              {/* Avatar dropdown */}
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 cursor-pointer bg-transparent border-0"
                >
                  <div className="h-8 w-8 rounded-full bg-gray-900 text-white flex items-center justify-center text-xs font-medium">
                    {user?.name?.charAt(0)?.toUpperCase() || "U"}
                  </div>
                  <span className="text-sm text-gray-700">
                    {user?.name?.split(" ")[0]}
                  </span>
                  <IconChevronDown
                    size={14}
                    className={`text-gray-400 transition-transform duration-200 ${
                      dropdownOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {dropdownOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setDropdownOpen(false)}
                    />
                    <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-xl shadow-lg z-20 py-1 overflow-hidden">

                      <div className="px-4 py-2.5 border-b border-gray-100">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {user?.name}
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                          {user?.email}
                        </p>
                      </div>

                      <Link
                        to={getDashboardLink()}
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                      >
                        <IconLayoutDashboard size={15} />
                        Dashboard
                      </Link>

                      {isCandidate && (
                        <Link
                          to="/profile"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                        >
                          <IconUser size={15} />
                          Profile
                        </Link>
                      )}

                      {isRecruiter && (
                        <Link
                          to="/recruiter/jobs/new"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                        >
                          <IconPlus size={15} />
                          Post a Job
                        </Link>
                      )}

                      <div className="border-t border-gray-100 mt-1" />

                      <button
                        onClick={() => {
                          setDropdownOpen(false)
                          handleLogout()
                        }}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 w-full text-left cursor-pointer bg-transparent border-0"
                      >
                        <IconLogout size={15} />
                        Logout
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Hamburger — mobile only */}
        <button
          className="md:hidden text-gray-600 hover:text-gray-900 bg-transparent border-0 cursor-pointer"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <IconX size={22} /> : <IconMenu2 size={22} />}
        </button>
      </div>

      {/* ── Mobile menu ── */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white px-6 pb-4">

          <div className="flex flex-col pt-2">
            <Link
              to="/jobs"
              onClick={() => setMobileMenuOpen(false)}
              className="text-sm text-gray-700 py-3 border-b border-gray-50"
            >
              Browse Jobs
            </Link>

            {!isAuthenticated && (
              <Link
                to="/auth/recruiter/signup"
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm text-gray-700 py-3 border-b border-gray-50"
              >
                For Recruiters
              </Link>
            )}

            {isCandidate && (
              <Link
                to="/feed"
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm text-gray-700 py-3 border-b border-gray-50"
              >
                For You
              </Link>
            )}

            {isRecruiter && (
              <>
                <Link
                  to="/recruiter/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-sm text-gray-700 py-3 border-b border-gray-50"
                >
                  Dashboard
                </Link>
                <Link
                  to="/recruiter/jobs/new"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-sm text-gray-700 py-3 border-b border-gray-50"
                >
                  Post a Job
                </Link>
              </>
            )}

            {/* Mobile auth — not logged in */}
            {!isAuthenticated && (
              <div className="flex gap-6 pt-4 mt-2 border-t border-gray-100">
                <Link
                  to="/auth/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-sm font-medium text-gray-700"
                >
                  Login
                </Link>
                <Link
                  to="/auth/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-sm font-medium text-gray-700"
                >
                  Sign up
                </Link>
              </div>
            )}

            {/* Mobile auth — logged in */}
            {isAuthenticated && (
              <div className="pt-4 mt-2 border-t border-gray-100">
                <p className="text-xs text-gray-500 mb-3">
                  {user?.name} · {user?.email}
                </p>

                <Link
                  to={getDashboardLink()}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 text-sm text-gray-700 py-2"
                >
                  <IconLayoutDashboard size={15} />
                  Dashboard
                </Link>

                <Link
                  to="/notifications"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 text-sm text-gray-700 py-2"
                >
                  <IconBell size={15} />
                  Notifications
                  {unreadCount > 0 && (
                    <span className="bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">
                      {unreadCount}
                    </span>
                  )}
                </Link>

                <button
                  onClick={() => {
                    setMobileMenuOpen(false)
                    handleLogout()
                  }}
                  className="flex items-center gap-2 text-sm text-red-600 py-2 bg-transparent border-0 cursor-pointer w-full text-left mt-1"
                >
                  <IconLogout size={15} />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}

export default Navbar