import { useState } from "react"
import { useParams, useNavigate, Link } from "react-router-dom"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import {
  IconArrowLeft,
  IconLoader2,
  IconUsers,
  IconFile,
  IconEye,
  IconMail,
} from "@tabler/icons-react"
import {
  getJobApplications,
  updateApplicationStatus,
  markApplicationViewed,
} from "../../services/application.service"
import { getJobById } from "../../services/job.service"
import Sidebar from "../../components/layout/Sidebar"
import { timeAgo ,getViewableUrl} from "../../utils/formatDate"
import { APP_STATUS_LABELS } from "../../utils/constants"
import toast from "react-hot-toast"


// ── Status badge ──
const StatusBadge = ({ status }) => {
  const config = {
    applied: { bg: "#dbeafe", color: "#1d4ed8" },
    under_review: { bg: "#fef9c3", color: "#a16207" },
    shortlisted: { bg: "#f3e8ff", color: "#7c3aed" },
    interview_scheduled: { bg: "#e0e7ff", color: "#4338ca" },
    offered: { bg: "#dcfce7", color: "#15803d" },
    rejected: { bg: "#fee2e2", color: "#b91c1c" },
    withdrawn: { bg: "#f3f4f6", color: "#4b5563" },
  }
  const c = config[status] || config.applied
  return (
    <span
      style={{
        fontSize: "11px",
        padding: "3px 10px",
        borderRadius: "99px",
        background: c.bg,
        color: c.color,
        fontWeight: 500,
        whiteSpace: "nowrap",
      }}
    >
      {APP_STATUS_LABELS[status] || status}
    </span>
  )
}

// ── Status options recruiter can set ──
const RECRUITER_STATUSES = [
  { value: "under_review", label: "Under Review" },
  { value: "shortlisted", label: "Shortlisted" },
  { value: "interview_scheduled", label: "Interview" },
  { value: "offered", label: "Offered" },
  { value: "rejected", label: "Rejected" },
]

const STATUS_FILTERS = [
  { id: "", label: "All" },
  { id: "applied", label: "Applied" },
  { id: "under_review", label: "Under Review" },
  { id: "shortlisted", label: "Shortlisted" },
  { id: "interview_scheduled", label: "Interview" },
  { id: "offered", label: "Offered" },
  { id: "rejected", label: "Rejected" },
]

const Applicants = () => {
  const { id: jobId } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [statusFilter, setStatusFilter] = useState("")
  const [page, setPage] = useState(1)

  // ── Fetch job info ──
  const { data: jobData } = useQuery({
    queryKey: ["job", jobId],
    queryFn: () => getJobById(jobId),
    enabled: !!jobId,
  })

  const job = jobData?.data?.job

  // ── Fetch applications ──
  const { data, isLoading } = useQuery({
    queryKey: ["jobApplications", jobId, statusFilter, page],
    queryFn: () =>
      getJobApplications(jobId, {
        status: statusFilter || undefined,
        page,
        limit: 20,
      }),
    enabled: !!jobId,
    keepPreviousData: true,
  })

  const applications = data?.data?.applications || []
  const stats = data?.data?.stats || {}
  const pagination = data?.data?.pagination || {}

  // ── Update status mutation ──
  const { mutate: handleStatusUpdate } = useMutation({
    mutationFn: ({ appId, status }) =>
      updateApplicationStatus(appId, status),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["jobApplications", jobId],
      })
      toast.success(
        `Moved to ${APP_STATUS_LABELS[variables.status]}`
      )
    },
    onError: (error) => {
      toast.error(
        error?.response?.data?.message || "Failed to update status"
      )
    },
  })

  // ── Mark viewed mutation ──
  const { mutate: handleMarkViewed } = useMutation({
    mutationFn: markApplicationViewed,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["jobApplications", jobId],
      })
    },
  })

  const handleFilterChange = (status) => {
    setStatusFilter(status)
    setPage(1)
  }

  // ── Stat cards ──
  const statCards = [
    { label: "Total", value: stats.total || 0, color: "#111827" },
    {
      label: "Shortlisted",
      value: stats.shortlisted || 0,
      color: "#7c3aed",
    },
    {
      label: "Interview",
      value: stats.interview_scheduled || 0,
      color: "#4338ca",
    },
    {
      label: "Offered",
      value: stats.offered || 0,
      color: "#15803d",
    },
  ]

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
            <button
              onClick={() => navigate("/recruiter/jobs")}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                background: "none",
                border: "none",
                cursor: "pointer",
                fontSize: "13px",
                color: "#6b7280",
                padding: 0,
                marginBottom: "10px",
              }}
            >
              <IconArrowLeft size={14} />
              Back to my jobs
            </button>
            <h1
              style={{
                fontSize: "20px",
                fontWeight: 700,
                color: "#111827",
                marginBottom: "4px",
              }}
            >
              {job?.title || "Applicants"}
            </h1>
            <p style={{ fontSize: "14px", color: "#6b7280" }}>
              {job?.company} · {job?.location} · {job?.jobType}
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
            {statCards.map((s) => (
              <div
                key={s.label}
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
                    fontSize: "22px",
                    fontWeight: 700,
                    color: s.color,
                    marginBottom: "2px",
                  }}
                >
                  {s.value}
                </div>
                <div
                  style={{ fontSize: "12px", color: "#9ca3af" }}
                >
                  {s.label}
                </div>
              </div>
            ))}
          </div>

          {/* Status filter */}
          <div
            style={{
              display: "flex",
              gap: "2px",
              background: "#f3f4f6",
              borderRadius: "10px",
              padding: "4px",
              width: "fit-content",
              marginBottom: "16px",
              flexWrap: "wrap",
            }}
          >
            {STATUS_FILTERS.map((f) => (
              <button
                key={f.id}
                onClick={() => handleFilterChange(f.id)}
                style={{
                  padding: "6px 12px",
                  fontSize: "12px",
                  borderRadius: "7px",
                  border: "none",
                  cursor: "pointer",
                  background:
                    statusFilter === f.id ? "white" : "transparent",
                  color:
                    statusFilter === f.id ? "#111827" : "#6b7280",
                  fontWeight: statusFilter === f.id ? 500 : 400,
                  boxShadow:
                    statusFilter === f.id
                      ? "0 1px 3px rgba(0,0,0,0.08)"
                      : "none",
                  transition: "all 0.15s",
                  whiteSpace: "nowrap",
                }}
              >
                {f.label}
                {f.id && stats[f.id] > 0 && (
                  <span
                    style={{
                      marginLeft: "4px",
                      fontSize: "11px",
                      color: "#9ca3af",
                    }}
                  >
                    ({stats[f.id]})
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Applications table */}
          <div
            style={{
              background: "white",
              border: "1px solid #e5e7eb",
              borderRadius: "12px",
              overflow: "hidden",
            }}
          >
            {/* Column headers */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "2fr 1fr 1fr 1fr 1.5fr",
                padding: "10px 16px",
                background: "#f9fafb",
                borderBottom: "1px solid #e5e7eb",
              }}
            >
              {[
                "Candidate",
                "Applied",
                "Status",
                "Resume",
                "Move to",
              ].map((h) => (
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
              ))}
            </div>

            {/* Loading */}
            {isLoading && (
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  padding: "50px",
                  color: "#9ca3af",
                }}
              >
                <IconLoader2
                  size={24}
                  style={{ animation: "spin 1s linear infinite" }}
                />
              </div>
            )}

            {/* Empty */}
            {!isLoading && applications.length === 0 && (
              <div
                style={{
                  textAlign: "center",
                  padding: "50px 20px",
                  color: "#6b7280",
                }}
              >
                <IconUsers
                  size={36}
                  style={{
                    color: "#d1d5db",
                    margin: "0 auto 12px",
                    display: "block",
                  }}
                />
                <p
                  style={{
                    fontSize: "14px",
                    fontWeight: 500,
                    color: "#111827",
                    marginBottom: "6px",
                  }}
                >
                  {statusFilter
                    ? `No ${APP_STATUS_LABELS[statusFilter]?.toLowerCase()} applicants`
                    : "No applicants yet"}
                </p>
                <p style={{ fontSize: "13px" }}>
                  {statusFilter
                    ? "Try a different status filter"
                    : "Share your job posting to attract candidates"}
                </p>
              </div>
            )}

            {/* Applicant rows */}
            {!isLoading &&
              applications.map((app, i) => (
                <div
                  key={app._id}
                  onClick={() => {
                    if (!app.isViewedByRecruiter) {
                      handleMarkViewed(app._id)
                    }
                  }}
                  style={{
                    display: "grid",
                    gridTemplateColumns:
                      "2fr 1fr 1fr 1fr 1.5fr",
                    padding: "12px 16px",
                    borderBottom:
                      i < applications.length - 1
                        ? "1px solid #f3f4f6"
                        : "none",
                    alignItems: "center",
                    background: app.isViewedByRecruiter
                      ? "white"
                      : "#fafafa",
                    cursor: "default",
                  }}
                >
                  {/* Candidate info */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                    }}
                  >
                    {/* Avatar */}
                    <div
                      style={{
                        width: "32px",
                        height: "32px",
                        borderRadius: "50%",
                        background: "#f3f4f6",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "13px",
                        fontWeight: 500,
                        color: "#374151",
                        flexShrink: 0,
                      }}
                    >
                      {app.candidate?.name
                        ?.charAt(0)
                        ?.toUpperCase() || "?"}
                    </div>
                    <div style={{ minWidth: 0 }}>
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
                          {app.candidate?.name}
                        </p>
                        {!app.isViewedByRecruiter && (
                          <span
                            style={{
                              fontSize: "10px",
                              background: "#dbeafe",
                              color: "#1d4ed8",
                              padding: "1px 6px",
                              borderRadius: "99px",
                              fontWeight: 500,
                            }}
                          >
                            New
                          </span>
                        )}
                      </div>
                      {/* Skills */}
                      <p
                        style={{
                          fontSize: "11px",
                          color: "#9ca3af",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {app.candidate?.profile?.skills
                          ?.slice(0, 3)
                          .join(", ") || "No skills listed"}
                      </p>
                    </div>
                  </div>

                  {/* Applied date */}
                  <span
                    style={{ fontSize: "12px", color: "#6b7280" }}
                  >
                    {timeAgo(app.createdAt)}
                  </span>

                  {/* Status badge */}
                  <StatusBadge status={app.status} />

                  {/* Resume + email */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                    }}
                  >
                    {/* {app.resume?.url && (
                      <a
                        href={app.resume.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "4px",
                          fontSize: "12px",
                          color: "#6b7280",
                          textDecoration: "none",
                        }}
                        title="View resume"
                      >
                        <IconFile size={14} />
                        Resume
                      </a>
                    )} */}
                    {app.resume?.url && (
  <a
    href={getViewableUrl(app.resume.url)}
    target="_blank"
    rel="noopener noreferrer"
    onClick={(e) => e.stopPropagation()}
    style={{
      display: "flex",
      alignItems: "center",
      gap: "4px",
      fontSize: "12px",
      color: "#6b7280",
      textDecoration: "none",
    }}
    title="View resume"
  >
    <IconFile size={14} />
    View
  </a>
)}
                    {app.candidate?.email && (
                      <a
                        href={`mailto:${app.candidate.email}`}
                        onClick={(e) => e.stopPropagation()}
                        style={{
                          color: "#9ca3af",
                          display: "flex",
                        }}
                        title={app.candidate.email}
                      >
                        <IconMail size={14} />
                      </a>
                    )}
                  </div>

                  {/* Move to dropdown */}
                  {app.status !== "withdrawn" ? (
                    <select
                      value=""
                      onChange={(e) => {
                        if (e.target.value) {
                          handleStatusUpdate({
                            appId: app._id,
                            status: e.target.value,
                          })
                        }
                      }}
                      onClick={(e) => e.stopPropagation()}
                      style={{
                        fontSize: "12px",
                        border: "1px solid #e5e7eb",
                        borderRadius: "8px",
                        padding: "5px 8px",
                        color: "#374151",
                        background: "white",
                        cursor: "pointer",
                        outline: "none",
                        maxWidth: "140px",
                      }}
                    >
                      <option value="">Move to...</option>
                      {RECRUITER_STATUSES.filter(
                        (s) => s.value !== app.status
                      ).map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <span
                      style={{
                        fontSize: "12px",
                        color: "#d1d5db",
                      }}
                    >
                      Withdrawn
                    </span>
                  )}
                </div>
              ))}

            {/* Pagination */}
            {!isLoading && pagination.totalPages > 1 && (
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  gap: "6px",
                  padding: "14px",
                  borderTop: "1px solid #f3f4f6",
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
          </div>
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

export default Applicants