import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import {
  IconBell,
  IconLoader2,
  IconChecks,
  IconBriefcase,
  IconFileText,
  IconUserCheck,
  IconAlertCircle,
  IconFlag,
} from "@tabler/icons-react"
import {
  getNotifications,
  markOneRead,
  markAllRead,
} from "../../services/notification.service"
import Sidebar from "../../components/layout/Sidebar"
import { timeAgo } from "../../utils/formatDate"
import toast from "react-hot-toast"

// ── Icon per notification type ──
const getNotifIcon = (type) => {
  const iconMap = {
    new_application: <IconFileText size={16} />,
    status_update: <IconUserCheck size={16} />,
    app_viewed: <IconFileText size={16} />,
    candidate_withdrew: <IconAlertCircle size={16} />,
    job_approved: <IconBriefcase size={16} />,
    job_rejected: <IconAlertCircle size={16} />,
    account_approved: <IconUserCheck size={16} />,
    account_rejected: <IconAlertCircle size={16} />,
    report: <IconFlag size={16} />,
  }
  return iconMap[type] || <IconBell size={16} />
}

const Notifications = () => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [page, setPage] = useState(1)

  // ── Fetch notifications ──
  const { data, isLoading } = useQuery({
    queryKey: ["allNotifications", page],
    queryFn: () => getNotifications({ page, limit: 15 }),
    keepPreviousData: true,
  })

  const notifications = data?.data?.notifications || []
  const unreadCount = data?.data?.unreadCount || 0
  const pagination = data?.data?.pagination || {}

  // ── Mark one read ──
  const { mutate: handleMarkOne } = useMutation({
    mutationFn: markOneRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allNotifications"] })
      queryClient.invalidateQueries({ queryKey: ["notifications", "unread"] })
    },
  })

  // ── Mark all read ──
  const { mutate: handleMarkAll, isPending: isMarkingAll } = useMutation({
    mutationFn: markAllRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allNotifications"] })
      queryClient.invalidateQueries({ queryKey: ["notifications", "unread"] })
      toast.success("All notifications marked as read")
    },
  })

  // ── Click a notification ──
  const handleClick = (notif) => {
    if (!notif.read) {
      handleMarkOne(notif._id)
    }
    if (notif.link && notif.link.trim() !== "") {
      navigate(notif.link)
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f9fafb",
        padding: "24px",
      }}
    >
      <div
        style={{
          maxWidth: "960px",
          margin: "0 auto",
          display: "flex",
          gap: "20px",
          alignItems: "flex-start",
        }}
      >
        <Sidebar />

        <div style={{ flex: 1, minWidth: 0 }}>

          {/* Header */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "20px",
            }}
          >
            <div>
              <h1
                style={{
                  fontSize: "20px",
                  fontWeight: 700,
                  color: "#111827",
                  marginBottom: "4px",
                }}
              >
                Notifications
              </h1>
              <p style={{ fontSize: "14px", color: "#6b7280" }}>
                {unreadCount > 0
                  ? `${unreadCount} unread notification${
                      unreadCount > 1 ? "s" : ""
                    }`
                  : "You're all caught up"}
              </p>
            </div>

            {unreadCount > 0 && (
              <button
                onClick={() => handleMarkAll()}
                disabled={isMarkingAll}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  fontSize: "13px",
                  color: "#374151",
                  background: "white",
                  border: "1px solid #d1d5db",
                  borderRadius: "8px",
                  padding: "8px 14px",
                  cursor: isMarkingAll ? "not-allowed" : "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                {isMarkingAll ? (
                  <IconLoader2
                    size={14}
                    style={{ animation: "spin 1s linear infinite" }}
                  />
                ) : (
                  <IconChecks size={14} />
                )}
                Mark all read
              </button>
            )}
          </div>

          {/* Loading */}
          {isLoading && (
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                padding: "60px 0",
                color: "#9ca3af",
              }}
            >
              <IconLoader2
                size={28}
                style={{ animation: "spin 1s linear infinite" }}
              />
            </div>
          )}

          {/* Empty state */}
          {!isLoading && notifications.length === 0 && (
            <div
              style={{
                textAlign: "center",
                padding: "60px 20px",
                color: "#6b7280",
              }}
            >
              <IconBell
                size={36}
                style={{
                  color: "#d1d5db",
                  margin: "0 auto 12px",
                  display: "block",
                }}
              />
              <p
                style={{
                  fontSize: "15px",
                  fontWeight: 500,
                  color: "#111827",
                  marginBottom: "6px",
                }}
              >
                No notifications yet
              </p>
              <p style={{ fontSize: "13px" }}>
                We'll notify you about application updates and more
              </p>
            </div>
          )}

          {/* Notification list */}
          {!isLoading && notifications.length > 0 && (
            <div
              style={{
                background: "white",
                border: "1px solid #e5e7eb",
                borderRadius: "12px",
                overflow: "hidden",
              }}
            >
              {notifications.map((notif, i) => (
                <div
                  key={notif._id}
                  onClick={() => handleClick(notif)}
                  style={{
                    display: "flex",
                    gap: "12px",
                    padding: "14px 16px",
                    borderBottom:
                      i < notifications.length - 1
                        ? "1px solid #f3f4f6"
                        : "none",
                    background: notif.read ? "white" : "#f9fafb",
                    cursor: "pointer",
                    transition: "background 0.15s",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = "#f3f4f6")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = notif.read
                      ? "white"
                      : "#f9fafb")
                  }
                >
                  {/* Icon */}
                  <div
                    style={{
                      width: "32px",
                      height: "32px",
                      borderRadius: "50%",
                      background: notif.read ? "#f3f4f6" : "#e0e7ff",
                      color: notif.read ? "#9ca3af" : "#4338ca",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    {getNotifIcon(notif.type)}
                  </div>

                  {/* Content */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p
                      style={{
                        fontSize: "13px",
                        color: "#111827",
                        fontWeight: notif.read ? 400 : 500,
                        lineHeight: 1.5,
                        marginBottom: "2px",
                      }}
                    >
                      {notif.message}
                    </p>
                    <p
                      style={{
                        fontSize: "12px",
                        color: "#9ca3af",
                      }}
                    >
                      {timeAgo(notif.createdAt)}
                    </p>
                  </div>

                  {/* Unread dot */}
                  {!notif.read && (
                    <div
                      style={{
                        width: "8px",
                        height: "8px",
                        borderRadius: "50%",
                        background: "#4338ca",
                        flexShrink: 0,
                        marginTop: "5px",
                      }}
                    />
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {!isLoading && pagination.totalPages > 1 && (
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                gap: "6px",
                marginTop: "16px",
              }}
            >
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                style={{
                  padding: "6px 12px",
                  borderRadius: "8px",
                  border: "1px solid #e5e7eb",
                  background: "white",
                  fontSize: "13px",
                  color: page === 1 ? "#d1d5db" : "#374151",
                  cursor: page === 1 ? "not-allowed" : "pointer",
                }}
              >
                Previous
              </button>
              <span
                style={{
                  fontSize: "13px",
                  color: "#6b7280",
                  padding: "0 8px",
                }}
              >
                Page {page} of {pagination.totalPages}
              </span>
              <button
                onClick={() =>
                  setPage((p) => Math.min(pagination.totalPages, p + 1))
                }
                disabled={page === pagination.totalPages}
                style={{
                  padding: "6px 12px",
                  borderRadius: "8px",
                  border: "1px solid #e5e7eb",
                  background: "white",
                  fontSize: "13px",
                  color:
                    page === pagination.totalPages
                      ? "#d1d5db"
                      : "#374151",
                  cursor:
                    page === pagination.totalPages
                      ? "not-allowed"
                      : "pointer",
                }}
              >
                Next
              </button>
            </div>
          )}
        </div>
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

export default Notifications