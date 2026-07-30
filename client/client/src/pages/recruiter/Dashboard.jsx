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
  IconChartBar,
} from "@tabler/icons-react"
import { getRecruiterDashboard, getMyJobs } from "../../services/recruiter.service"
import { updateJobStatus } from "../../services/job.service"
import Sidebar from "../../components/layout/Sidebar"
import { daysLeft } from "../../utils/formatDate"
import toast from "react-hot-toast"

// ── Job status badge ──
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

const RecruiterDashboard = () => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [jobPage, setJobPage] = useState(1)

  // ── Fetch dashboard stats ──
  const { data: dashData, isLoading: dashLoading } = useQuery({
    queryKey: ["recruiterDashboard"],
    queryFn: getRecruiterDashboard,
  })

  // ── Fetch recruiter jobs ──
  const { data: jobsData, isLoading: jobsLoading } = useQuery({
    queryKey: ["myJobs", jobPage],
    queryFn: () => getMyJobs({ page: jobPage, limit: 10 }),
    keepPreviousData: true,
  })

  const stats = dashData?.data?.stats || {}
  const jobs = jobsData?.data?.jobs || []
  const pagination = jobsData?.data?.pagination || {}

  // ── Pause/Resume job mutation ──
  const { mutate: handleStatusChange } = useMutation({
    mutationFn: ({ id, status }) => updateJobStatus(id, status),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["myJobs"] })
      queryClient.invalidateQueries({ queryKey: ["recruiterDashboard"] })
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

  const statCards = [
    {
      label: "Total jobs",
      value: stats.totalJobs || 0,
      color: "#111827",
      icon: <IconBriefcase size={18} />,
    },
    {
      label: "Active",
      value: stats.activeJobs || 0,
      color: "#15803d",
      icon: <IconChartBar size={18} />,
    },
    {
      label: "Applications",
      value: stats.totalApplications || 0,
      color: "#1d4ed8",
      icon: <IconUsers size={18} />,
    },
    {
      label: "Shortlisted",
      value: stats.shortlisted || 0,
      color: "#7c3aed",
      icon: <IconUsers size={18} />,
    },
    {
      label: "Offered",
      value: stats.offered || 0,
      color: "#15803d",
      icon: <IconUsers size={18} />,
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
                Dashboard
              </h1>
              <p style={{ fontSize: "14px", color: "#6b7280" }}>
                Overview of your hiring activity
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

          {/* Stats row */}
          {dashLoading ? (
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                padding: "30px 0",
              }}
            >
              <IconLoader2
                size={24}
                style={{
                  color: "#9ca3af",
                  animation: "spin 1s linear infinite",
                }}
              />
            </div>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(5, 1fr)",
                gap: "10px",
                marginBottom: "24px",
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
                      fontSize: "22px",
                      fontWeight: 700,
                      color: stat.color,
                      marginBottom: "2px",
                    }}
                  >
                    {stat.value}
                  </div>
                  <div
                    style={{
                      fontSize: "11px",
                      color: "#9ca3af",
                    }}
                  >
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Jobs table */}
          <div
            style={{
              background: "white",
              border: "1px solid #e5e7eb",
              borderRadius: "12px",
              overflow: "hidden",
            }}
          >
            {/* Table header row */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "14px 16px",
                borderBottom: "1px solid #e5e7eb",
              }}
            >
              <span
                style={{
                  fontSize: "14px",
                  fontWeight: 600,
                  color: "#111827",
                }}
              >
                Recent jobs
              </span>
              <Link
                to="/recruiter/jobs"
                style={{
                  fontSize: "12px",
                  color: "#6b7280",
                  textDecoration: "none",
                }}
              >
                View all →
              </Link>
            </div>

            {/* Column headers */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr",
                padding: "8px 16px",
                background: "#f9fafb",
                borderBottom: "1px solid #e5e7eb",
              }}
            >
              {["Job title", "Status", "Apps", "Expires", "Actions"].map(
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
            {jobsLoading && (
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  padding: "40px",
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
            {!jobsLoading && jobs.length === 0 && (
              <div
                style={{
                  textAlign: "center",
                  padding: "40px 20px",
                  color: "#6b7280",
                }}
              >
                <p
                  style={{
                    fontSize: "14px",
                    fontWeight: 500,
                    color: "#111827",
                    marginBottom: "6px",
                  }}
                >
                  No jobs posted yet
                </p>
                <p
                  style={{
                    fontSize: "13px",
                    marginBottom: "14px",
                  }}
                >
                  Post your first job to start receiving applications
                </p>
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
              </div>
            )}

            {/* Job rows */}
            {!jobsLoading &&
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
                  {/* Title + posted date */}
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
                      {job.location} · {job.jobType}
                    </p>
                  </div>

                  {/* Status */}
                  <StatusBadge status={job.status} />

                  {/* Applications count */}
                  <span
                    style={{
                      fontSize: "13px",
                      color: "#374151",
                    }}
                  >
                    {job.applicationsCount}
                    {job.maxApplications && (
                      <span style={{ color: "#9ca3af" }}>
                        {" / "}{job.maxApplications}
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
                            : "#d1d5db",
                        padding: 0,
                        display: "flex",
                      }}
                    >
                      <IconUsers size={16} />
                    </button>

                    {/* Edit */}
                    {/* <button
                      onClick={() =>
                        navigate(
                          `/recruiter/jobs/${job._id}/edit`
                        )
                      }
                      title="Edit job"
                      style={{
                        background: "none",
                        border: "none",
                        cursor: ["active", "paused", "draft"].includes(
                          job.status
                        )
                          ? "pointer"
                          : "default",
                        color: ["active", "paused", "draft"].includes(
                          job.status
                        )
                          ? "#6b7280"
                          : "#d1d5db",
                        padding: 0,
                        display: "flex",
                      }}
                    >
                      <IconPencil size={16} />
                    </button> */}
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

                    {/* Pause / Resume */}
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
            {!jobsLoading && pagination.totalPages > 1 && (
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
                    setJobPage((p) => Math.max(1, p - 1))
                  }
                  disabled={jobPage === 1}
                  style={{
                    padding: "6px 12px",
                    borderRadius: "8px",
                    border: "1px solid #e5e7eb",
                    background: "white",
                    fontSize: "13px",
                    color: jobPage === 1 ? "#d1d5db" : "#374151",
                    cursor:
                      jobPage === 1 ? "not-allowed" : "pointer",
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
                  Page {jobPage} of {pagination.totalPages}
                </span>
                <button
                  onClick={() =>
                    setJobPage((p) =>
                      Math.min(pagination.totalPages, p + 1)
                    )
                  }
                  disabled={jobPage === pagination.totalPages}
                  style={{
                    padding: "6px 12px",
                    borderRadius: "8px",
                    border: "1px solid #e5e7eb",
                    background: "white",
                    fontSize: "13px",
                    color:
                      jobPage === pagination.totalPages
                        ? "#d1d5db"
                        : "#374151",
                    cursor:
                      jobPage === pagination.totalPages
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

export default RecruiterDashboard