import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import {
  IconPlus,
  IconUsers,
  IconPencil,
  IconPlayerPause,
  IconPlayerPlay,
  IconLoader2,
  IconBriefcase,
} from "@tabler/icons-react"
import { getMyJobs } from "../../services/recruiter.service"
import { updateJobStatus } from "../../services/job.service"
import Sidebar from "../../components/layout/Sidebar"
import { timeAgo, daysLeft } from "../../utils/formatDate"
import toast from "react-hot-toast"
// import { socket } from "../../socket/socket"

// ── Status badge ──
const StatusBadge = ({ status }) => {
  const config = {
    active: { bg: "#dcfce7", color: "#15803d", label: "Active" },
    paused: { bg: "#fef9c3", color: "#a16207", label: "Paused" },
    pending: { bg: "#f3f4f6", color: "#4b5563", label: "Pending" },
    rejected: { bg: "#fee2e2", color: "#b91c1c", label: "Rejected" },
    closed: { bg: "#f3f4f6", color: "#4b5563", label: "Closed" },
    expired: { bg: "#fee2e2", color: "#b91c1c", label: "Expired" },
    draft: { bg: "#f3f4f6", color: "#4b5563", label: "Draft" },
  }
  const c = config[status] || config.draft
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
      {c.label}
    </span>
  )
}

const STATUS_FILTERS = [
  { id: "", label: "All" },
  { id: "active", label: "Active" },
  { id: "paused", label: "Paused" },
  { id: "pending", label: "Pending" },
  { id: "closed", label: "Closed" },
  { id: "expired", label: "Expired" },
]

const MyJobs = () => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [statusFilter, setStatusFilter] = useState("")
  const [page, setPage] = useState(1)

//   useEffect(() => {
//   const handleApplicationCountUpdated = () => {
//     queryClient.invalidateQueries({
//       queryKey: ["myJobs"],
//     });
//   };

//   socket.on(
//     "job:application-count-updated",
//     handleApplicationCountUpdated
//   );

//   return () => {
//     socket.off(
//       "job:application-count-updated",
//       handleApplicationCountUpdated
//     );
//   };
// }, [queryClient]);

  // ── Fetch jobs ──
  const { data, isLoading } = useQuery({
    queryKey: ["myJobs", statusFilter, page],
    queryFn: () =>
      getMyJobs({ status: statusFilter || undefined, page, limit: 10 }),
    keepPreviousData: true,
  })

  const jobs = data?.data?.jobs || []
  const pagination = data?.data?.pagination || {}

  // ── Pause/resume mutation ──
  const { mutate: handleStatusChange } = useMutation({
    mutationFn: ({ id, status }) => updateJobStatus(id, status),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["myJobs"] })
      toast.success(
        variables.status === "paused"
          ? "Job paused"
          : "Job is now active"
      )
    },
    onError: (error) => {
      toast.error(
        error?.response?.data?.message || "Failed to update status"
      )
    },
  })

  const handleFilterChange = (status) => {
    setStatusFilter(status)
    setPage(1)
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
                My Jobs
              </h1>
              <p style={{ fontSize: "14px", color: "#6b7280" }}>
                Manage all your job postings
              </p>
            </div>
            <Link
              to="/recruiter/jobs/new"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                background: "#111827",
                color: "white",
                textDecoration: "none",
                padding: "9px 16px",
                borderRadius: "8px",
                fontSize: "13px",
                fontWeight: 500,
              }}
            >
              <IconPlus size={15} />
              Post a job
            </Link>
          </div>

          {/* Status filter tabs */}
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
            {STATUS_FILTERS.map((f) => (
              <button
                key={f.id}
                onClick={() => handleFilterChange(f.id)}
                style={{
                  padding: "6px 14px",
                  fontSize: "13px",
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
              </button>
            ))}
          </div>

          {/* Jobs table */}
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
                gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr",
                padding: "10px 16px",
                background: "#f9fafb",
                borderBottom: "1px solid #e5e7eb",
              }}
            >
              {["Job title", "Status", "Apps", "Expiry", "Actions"].map(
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
            {!isLoading && jobs.length === 0 && (
              <div
                style={{
                  textAlign: "center",
                  padding: "50px 20px",
                  color: "#6b7280",
                }}
              >
                <IconBriefcase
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
                  {statusFilter
                    ? `No ${statusFilter} jobs`
                    : "No jobs posted yet"}
                </p>
                <p
                  style={{
                    fontSize: "13px",
                    marginBottom: "16px",
                  }}
                >
                  {statusFilter
                    ? "Try a different status filter"
                    : "Post your first job to start receiving applications"}
                </p>
                {!statusFilter && (
                  <Link
                    to="/recruiter/jobs/new"
                    style={{
                      fontSize: "13px",
                      color: "#111827",
                      textDecoration: "none",
                      border: "1px solid #d1d5db",
                      padding: "8px 16px",
                      borderRadius: "8px",
                    }}
                  >
                    Post a job
                  </Link>
                )}
              </div>
            )}

            {/* Job rows */}
            {!isLoading &&
              jobs.map((job, i) => (
                <div
                  key={job._id}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr",
                    padding: "12px 16px",
                    borderBottom:
                      i < jobs.length - 1
                        ? "1px solid #f3f4f6"
                        : "none",
                    alignItems: "center",
                  }}
                >
                  {/* Title */}
                  <div>
                    <p
                      style={{
                        fontSize: "13px",
                        fontWeight: 500,
                        color: "#111827",
                        marginBottom: "2px",
                      }}
                    >
                      {job.title}
                    </p>
                    <p
                      style={{
                        fontSize: "11px",
                        color: "#9ca3af",
                      }}
                    >
                      {job.location} · {job.jobType} ·{" "}
                      {timeAgo(job.createdAt)}
                    </p>
                  </div>

                  {/* Status */}
                  <StatusBadge status={job.status} />

                  {/* Apps */}
                  <span
                    style={{
                      fontSize: "13px",
                      color: "#374151",
                    }}
                  >
                    {job.applicationsCount}
                    {job.maxApplications && (
                      <span style={{ color: "#9ca3af" }}>
                        {" "}/ {job.maxApplications}
                      </span>
                    )}
                  </span>

                  {/* Expiry */}
                  <span
                    style={{
                      fontSize: "12px",
                      color:
                        job.expiresAt &&
                        new Date(job.expiresAt) - new Date() <
                          3 * 24 * 60 * 60 * 1000
                          ? "#ef4444"
                          : "#6b7280",
                    }}
                  >
                    {daysLeft(job.expiresAt)}
                  </span>

                  {/* Actions */}
                  <div
                    style={{
                      display: "flex",
                      gap: "10px",
                      alignItems: "center",
                    }}
                  >
                    {/* View applicants */}
                    <button
                      onClick={() =>
                        navigate(
                          `/recruiter/jobs/${job._id}/applicants`
                        )
                      }
                      title="View applicants"
                      style={{
                        background: "none",
                        border: "none",
                        cursor:
                          job.applicationsCount > 0
                            ? "pointer"
                            : "default",
                        color:
                          job.applicationsCount > 0
                            ? "#6b7280"
                            : "#e5e7eb",
                        padding: 0,
                        display: "flex",
                      }}
                    >
                      <IconUsers size={16} />
                    </button>

                    {/* Edit */}
                    {["paused", "draft"].includes(job.status) && (
                      <button
                        onClick={() =>
                          navigate(`/recruiter/jobs/${job._id}/edit`)
                        }
                        title="Edit job"
                        style={{
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          color: "#6b7280",
                          padding: 0,
                          display: "flex",
                        }}
                      >
                        <IconPencil size={16} />
                      </button>
                    )}

                    {/* Pause */}
                    {job.status === "active" && (
                      <button
                        onClick={() =>
                          handleStatusChange({
                            id: job._id,
                            status: "paused",
                          })
                        }
                        title="Pause job"
                        style={{
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          color: "#6b7280",
                          padding: 0,
                          display: "flex",
                        }}
                      >
                        <IconPlayerPause size={16} />
                      </button>
                    )}

                    {/* Resume */}
                    {job.status === "paused" && (
                      <button
                        onClick={() =>
                          handleStatusChange({
                            id: job._id,
                            status: "active",
                          })
                        }
                        title="Resume job"
                        style={{
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          color: "#6b7280",
                          padding: 0,
                          display: "flex",
                        }}
                      >
                        <IconPlayerPlay size={16} />
                      </button>
                    )}
                  </div>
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

export default MyJobs