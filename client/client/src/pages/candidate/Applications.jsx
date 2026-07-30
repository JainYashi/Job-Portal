import { useState } from "react"
import { Link } from "react-router-dom"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import {
  IconLoader2,
  IconFileText,
  IconExternalLink,
  IconAlertCircle,
} from "@tabler/icons-react"
import {
  getMyApplications,
  withdrawApplication,
  getTrackedJobs,
  updateTrackedJob,
} from "../../services/application.service"
import Sidebar from "../../components/layout/Sidebar"
import toast from "react-hot-toast"
import { APP_STATUS_LABELS, APP_STATUS_COLORS } from "../../utils/constants"
import { timeAgo } from "../../utils/formatDate"

// ── Status badge ──
const StatusBadge = ({ status }) => {
  const label = APP_STATUS_LABELS[status] || status
  const color = APP_STATUS_COLORS[status] || "gray"

  const colors = {
    blue: { bg: "#dbeafe", text: "#1d4ed8" },
    amber: { bg: "#fef9c3", text: "#a16207" },
    purple: { bg: "#f3e8ff", text: "#7c3aed" },
    indigo: { bg: "#e0e7ff", text: "#4338ca" },
    green: { bg: "#dcfce7", text: "#15803d" },
    red: { bg: "#fee2e2", text: "#b91c1c" },
    gray: { bg: "#f3f4f6", text: "#4b5563" },
  }

  const c = colors[color] || colors.gray

  return (
    <span
      style={{
        fontSize: "11px",
        padding: "3px 10px",
        borderRadius: "99px",
        background: c.bg,
        color: c.text,
        fontWeight: 500,
        whiteSpace: "nowrap",
      }}
    >
      {label}
    </span>
  )
}

// ── External status options ──
const EXTERNAL_STATUSES = [
  { value: "applied", label: "Applied" },
  { value: "interview_scheduled", label: "Interview" },
  { value: "offer_received", label: "Offer received" },
  { value: "rejected", label: "Rejected" },
  { value: "withdrawn", label: "Withdrawn" },
]

const Applications = () => {
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] = useState("portal")
  const [page, setPage] = useState(1)
  const [withdrawingId, setWithdrawingId] = useState(null)

  // ── Fetch portal applications ──
  const { data: appData, isLoading: appLoading } = useQuery({
    queryKey: ["myApplications", page],
    queryFn: () => getMyApplications({ page, limit: 10 }),
    // enabled: activeTab === "portal",
    keepPreviousData: true,
  })

  // ── Fetch tracked external jobs ──
  const { data: trackedData, isLoading: trackedLoading } = useQuery({
    queryKey: ["trackedJobs"],
    queryFn: getTrackedJobs,
    // enabled: activeTab === "external",
  })

  const applications = appData?.data?.applications || []
  const stats = appData?.data?.stats || {}
  const pagination = appData?.data?.pagination || {}
  const trackedJobs = trackedData?.data?.tracked || []
  const trackedStats = trackedData?.data?.stats || {}

  // ── Withdraw mutation ──
  const { mutate: handleWithdraw } = useMutation({
    mutationFn: withdrawApplication,
    onSuccess: () => {
      toast.success("Application withdrawn")
      queryClient.invalidateQueries({ queryKey: ["myApplications"] })
      setWithdrawingId(null)
    },
    onError: (error) => {
      toast.error(
        error?.response?.data?.message || "Failed to withdraw"
      )
      setWithdrawingId(null)
    },
  })

  // ── Update tracked status mutation ──
  const { mutate: handleUpdateTracked } = useMutation({
    mutationFn: ({ id, status }) => updateTrackedJob(id, status),
    onSuccess: () => {
      toast.success("Status updated")
      queryClient.invalidateQueries({ queryKey: ["trackedJobs"] })
    },
    onError: () => toast.error("Failed to update status"),
  })

  // const isLoading =
  //   (activeTab === "portal" && appLoading) ||
  //   (activeTab === "external" && trackedLoading)
    const isLoading =
  activeTab === "portal"
    ? appLoading
    : trackedLoading

  // Stat cards config
  // const statCards = [
  //   { label: "Total applied", value: stats.total || 0, color: "#111827" },
  //   { label: "Shortlisted", value: stats.shortlisted || 0, color: "#7c3aed" },
  //   { label: "Interviews", value: stats.interview_scheduled || 0, color: "#1d4ed8" },
  //   { label: "Offers", value: stats.offered || 0, color: "#15803d" },
  // ]

  const statCards = [
  {
    label: "Portal applied",
    value: stats.total || 0,
    color: "#111827",
  },
  {
    label: "External tracked",
    value: trackedStats.total || 0,
    color: "#1d4ed8",
  },
  {
    label: "Shortlisted",
    value: stats.shortlisted || 0,
    color: "#7c3aed",
  },
  {
    label: "Offers received",
    value: (stats.offered || 0) + (trackedStats.offer_received || 0),
    color: "#15803d",
  },
]
  // Withdrawal allowed statuses
  const canWithdraw = (status) =>
    !["withdrawn", "rejected", "offered"].includes(status)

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
          <div style={{ marginBottom: "20px" }}>
            <h1
              style={{
                fontSize: "20px",
                fontWeight: 700,
                color: "#111827",
                marginBottom: "4px",
              }}
            >
              My Applications
            </h1>
            <p style={{ fontSize: "14px", color: "#6b7280" }}>
              Track your job applications in one place
            </p>
          </div>

          {/* Stats row */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: "10px",
              marginBottom: "20px",
            }}
          >
            {statCards.map((stat) => (
              <div
                key={stat.label}
                style={{
                  background: "white",
                  border: "1px solid #e5e7eb",
                  borderRadius: "10px",
                  padding: "14px 16px",
                  textAlign: "center",
                }}
              >
                <div
                  style={{
                    fontSize: "24px",
                    fontWeight: 700,
                    color: stat.color,
                    marginBottom: "2px",
                  }}
                >
                  {stat.value}
                </div>
                <div
                  style={{ fontSize: "12px", color: "#9ca3af" }}
                >
                  {stat.label}
                </div>
              </div>
            ))}
          </div>

          {/* Tabs */}
          <div
            style={{
              display: "flex",
              gap: "2px",
              background: "#f3f4f6",
              borderRadius: "10px",
              padding: "4px",
              width: "fit-content",
              marginBottom: "16px",
            }}
          >
            {[
              { id: "portal", label: "Portal jobs" },
              { id: "external", label: "External tracked" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id)
                  setPage(1)
                }}
                style={{
                  padding: "7px 16px",
                  fontSize: "13px",
                  borderRadius: "7px",
                  border: "none",
                  cursor: "pointer",
                  background:
                    activeTab === tab.id ? "white" : "transparent",
                  color:
                    activeTab === tab.id ? "#111827" : "#6b7280",
                  fontWeight: activeTab === tab.id ? 500 : 400,
                  boxShadow:
                    activeTab === tab.id
                      ? "0 1px 3px rgba(0,0,0,0.08)"
                      : "none",
                  transition: "all 0.15s",
                }}
              >
                {tab.label}
              </button>
            ))}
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

          {/* ── PORTAL APPLICATIONS TABLE ── */}
          {!isLoading && activeTab === "portal" && (
            <>
              {applications.length === 0 ? (
                <div
                  style={{
                    textAlign: "center",
                    padding: "60px 20px",
                    color: "#6b7280",
                  }}
                >
                  <IconFileText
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
                    No applications yet
                  </p>
                  <p
                    style={{
                      fontSize: "13px",
                      marginBottom: "16px",
                    }}
                  >
                    Start applying to portal jobs to track them here
                  </p>
                  <Link
                    to="/jobs"
                    style={{
                      fontSize: "13px",
                      color: "#111827",
                      textDecoration: "none",
                      border: "1px solid #d1d5db",
                      padding: "8px 16px",
                      borderRadius: "8px",
                    }}
                  >
                    Browse jobs
                  </Link>
                </div>
              ) : (
                <div
                  style={{
                    background: "white",
                    border: "1px solid #e5e7eb",
                    borderRadius: "12px",
                    overflow: "hidden",
                  }}
                >
                  {/* Table header */}
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns:
                        "2fr 1fr 1fr 1fr",
                      padding: "10px 16px",
                      background: "#f9fafb",
                      borderBottom: "1px solid #e5e7eb",
                    }}
                  >
                    {["Job", "Applied", "Status", "Action"].map(
                      (h) => (
                        <span
                          key={h}
                          style={{
                            fontSize: "11px",
                            fontWeight: 600,
                            color: "#9ca3af",
                            textTransform: "uppercase",
                            letterSpacing: "0.05em",
                          }}
                        >
                          {h}
                        </span>
                      )
                    )}
                  </div>

                  {/* Table rows */}
                  {applications.map((app, i) => (
                    <div
                      key={app._id}
                      style={{
                        display: "grid",
                        gridTemplateColumns: "2fr 1fr 1fr 1fr",
                        padding: "12px 16px",
                        borderBottom:
                          i < applications.length - 1
                            ? "1px solid #f3f4f6"
                            : "none",
                        alignItems: "center",
                      }}
                    >
                      {/* Job info */}
                      <div>
                        <Link
                          to={`/jobs/${app.job?._id}`}
                          style={{
                            fontSize: "13px",
                            fontWeight: 500,
                            color: "#111827",
                            textDecoration: "none",
                          }}
                          onMouseEnter={(e) =>
                            (e.target.style.textDecoration =
                              "underline")
                          }
                          onMouseLeave={(e) =>
                            (e.target.style.textDecoration = "none")
                          }
                        >
                          {app.job?.title}
                        </Link>
                        <p
                          style={{
                            fontSize: "12px",
                            color: "#9ca3af",
                            marginTop: "1px",
                          }}
                        >
                          {app.job?.company}
                        </p>
                      </div>

                      {/* Applied date */}
                      <span
                        style={{
                          fontSize: "12px",
                          color: "#6b7280",
                        }}
                      >
                        {timeAgo(app.createdAt)}
                      </span>

                      {/* Status badge */}
                      <StatusBadge status={app.status} />

                      {/* Action */}
                      <div>
                        {canWithdraw(app.status) && (
                          <>
                            {withdrawingId === app._id ? (
                              <div
                                style={{
                                  fontSize: "12px",
                                  color: "#6b7280",
                                  display: "flex",
                                  gap: "8px",
                                }}
                              >
                                <button
                                  onClick={() =>
                                    handleWithdraw(app._id)
                                  }
                                  style={{
                                    fontSize: "12px",
                                    color: "#ef4444",
                                    background: "none",
                                    border: "none",
                                    cursor: "pointer",
                                    padding: 0,
                                  }}
                                >
                                  Confirm
                                </button>
                                <button
                                  onClick={() =>
                                    setWithdrawingId(null)
                                  }
                                  style={{
                                    fontSize: "12px",
                                    color: "#9ca3af",
                                    background: "none",
                                    border: "none",
                                    cursor: "pointer",
                                    padding: 0,
                                  }}
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() =>
                                  setWithdrawingId(app._id)
                                }
                                style={{
                                  fontSize: "12px",
                                  color: "#9ca3af",
                                  background: "none",
                                  border: "none",
                                  cursor: "pointer",
                                  padding: 0,
                                }}
                                onMouseEnter={(e) =>
                                  (e.target.style.color = "#ef4444")
                                }
                                onMouseLeave={(e) =>
                                  (e.target.style.color = "#9ca3af")
                                }
                              >
                                Withdraw
                              </button>
                            )}
                          </>
                        )}
                        {!canWithdraw(app.status) && (
                          <span
                            style={{
                              fontSize: "12px",
                              color: "#d1d5db",
                            }}
                          >
                            —
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Pagination */}
              {pagination.totalPages > 1 && (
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
                    onClick={() =>
                      setPage((p) => Math.max(1, p - 1))
                    }
                    disabled={page === 1}
                    style={{
                      padding: "6px 12px",
                      borderRadius: "8px",
                      border: "1px solid #e5e7eb",
                      background: "white",
                      fontSize: "13px",
                      color: page === 1 ? "#d1d5db" : "#374151",
                      cursor:
                        page === 1 ? "not-allowed" : "pointer",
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
                      setPage((p) =>
                        Math.min(pagination.totalPages, p + 1)
                      )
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
            </>
          )}

          {/* ── EXTERNAL TRACKED TABLE ── */}
          {!isLoading && activeTab === "external" && (
            <>
              {/* External stats */}
              {trackedJobs.length > 0 && (
                <div
                  style={{
                    display: "flex",
                    gap: "8px",
                    flexWrap: "wrap",
                    marginBottom: "14px",
                  }}
                >
                  {Object.entries(trackedStats)
                    .filter(
                      ([k, v]) => k !== "total" && v > 0
                    )
                    .map(([key, val]) => (
                      <div
                        key={key}
                        style={{
                          fontSize: "12px",
                          padding: "4px 10px",
                          borderRadius: "99px",
                          background: "#f3f4f6",
                          color: "#374151",
                          border: "1px solid #e5e7eb",
                        }}
                      >
                        {APP_STATUS_LABELS[key] || key}: {val}
                      </div>
                    ))}
                </div>
              )}

              {trackedJobs.length === 0 ? (
                <div
                  style={{
                    textAlign: "center",
                    padding: "60px 20px",
                    color: "#6b7280",
                  }}
                >
                  <IconExternalLink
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
                    No tracked external jobs
                  </p>
                  <p
                    style={{
                      fontSize: "13px",
                      marginBottom: "16px",
                    }}
                  >
                    Click "Track this application" on any external
                    job to add it here
                  </p>
                  <Link
                    to="/jobs?source=aggregated"
                    style={{
                      fontSize: "13px",
                      color: "#111827",
                      textDecoration: "none",
                      border: "1px solid #d1d5db",
                      padding: "8px 16px",
                      borderRadius: "8px",
                    }}
                  >
                    Browse external jobs
                  </Link>
                </div>
              ) : (
                <div
                  style={{
                    background: "white",
                    border: "1px solid #e5e7eb",
                    borderRadius: "12px",
                    overflow: "hidden",
                  }}
                >
                  {/* Table header */}
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "2fr 1fr 1.5fr",
                      padding: "10px 16px",
                      background: "#f9fafb",
                      borderBottom: "1px solid #e5e7eb",
                    }}
                  >
                    {["Job", "Tracked", "Update status"].map(
                      (h) => (
                        <span
                          key={h}
                          style={{
                            fontSize: "11px",
                            fontWeight: 600,
                            color: "#9ca3af",
                            textTransform: "uppercase",
                            letterSpacing: "0.05em",
                          }}
                        >
                          {h}
                        </span>
                      )
                    )}
                  </div>

                  {/* Table rows */}
                  {trackedJobs.map((tracked, i) => (
                    <div
                      key={tracked._id}
                      style={{
                        display: "grid",
                        gridTemplateColumns: "2fr 1fr 1.5fr",
                        padding: "12px 16px",
                        borderBottom:
                          i < trackedJobs.length - 1
                            ? "1px solid #f3f4f6"
                            : "none",
                        alignItems: "center",
                      }}
                    >
                      {/* Job snapshot */}
                      <div>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "6px",
                          }}
                        >
                          <p
                            style={{
                              fontSize: "13px",
                              fontWeight: 500,
                              color: "#111827",
                            }}
                          >
                            {tracked.jobSnapshot?.title ||
                              tracked.job?.title ||
                              "Untitled"}
                          </p>
                          {tracked.job?.applyUrl && (
                            <a
                              href={tracked.job.applyUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              style={{ color: "#9ca3af" }}
                            >
                              <IconExternalLink size={12} />
                            </a>
                          )}
                        </div>
                        <p
                          style={{
                            fontSize: "12px",
                            color: "#9ca3af",
                            marginTop: "1px",
                          }}
                        >
                          {tracked.jobSnapshot?.company ||
                            tracked.job?.company}
                        </p>
                      </div>

                      {/* Tracked date */}
                      <span
                        style={{
                          fontSize: "12px",
                          color: "#6b7280",
                        }}
                      >
                        {timeAgo(tracked.createdAt)}
                      </span>

                      {/* One-tap status update */}
                      <select
                        value={tracked.status}
                        onChange={(e) =>
                          handleUpdateTracked({
                            id: tracked._id,
                            status: e.target.value,
                          })
                        }
                        style={{
                          fontSize: "12px",
                          border: "1px solid #e5e7eb",
                          borderRadius: "8px",
                          padding: "5px 8px",
                          color: "#374151",
                          background: "white",
                          cursor: "pointer",
                          outline: "none",
                          maxWidth: "150px",
                        }}
                      >
                        {EXTERNAL_STATUSES.map((s) => (
                          <option key={s.value} value={s.value}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              )}
            </>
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

export default Applications