import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import {
  IconLoader2,
  IconCheck,
  IconX,
  IconTrash,
  IconAlertCircle,
  IconBriefcase,
  IconExternalLink,
} from "@tabler/icons-react"
import {
  getAllJobsAdmin,
  approveJob,
  rejectJob,
  deleteJob,
} from "../../services/admin.service"
import Sidebar from "../../components/layout/Sidebar"
import { timeAgo, daysLeft } from "../../utils/formatDate"
import toast from "react-hot-toast"

// ── Status badge ──
const StatusBadge = ({ status }) => {
  const config = {
    active: { bg: "#dcfce7", color: "#15803d", label: "Active" },
    pending: { bg: "#fef9c3", color: "#a16207", label: "Pending" },
    paused: { bg: "#f3f4f6", color: "#4b5563", label: "Paused" },
    rejected: { bg: "#fee2e2", color: "#b91c1c", label: "Rejected" },
    closed: { bg: "#f3f4f6", color: "#4b5563", label: "Closed" },
    expired: { bg: "#fee2e2", color: "#b91c1c", label: "Expired" },
  }
  const c = config[status] || config.pending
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

// ── Source badge ──
const SourceBadge = ({ source }) => (
  <span
    style={{
      fontSize: "11px",
      padding: "2px 8px",
      borderRadius: "99px",
      background: source === "portal" ? "#dcfce7" : "#dbeafe",
      color: source === "portal" ? "#15803d" : "#1d4ed8",
      fontWeight: 500,
    }}
  >
    {source === "portal" ? "Portal" : "External"}
  </span>
)

const TABS = [
  { id: "pending", label: "Pending" },
  { id: "all", label: "All Jobs" },
]

const AdminJobs = () => {
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] = useState("pending")
  const [sourceFilter, setSourceFilter] = useState("")
  const [page, setPage] = useState(1)

  // ── Modal states ──
  const [rejectModal, setRejectModal] = useState(null)
  const [rejectReason, setRejectReason] = useState("")
  const [deleteModal, setDeleteModal] = useState(null)

  // ── Build query params ──
  const buildParams = () => {
    const params = { page, limit: 15 }
    if (activeTab === "pending") params.status = "pending"
    if (sourceFilter) params.source = sourceFilter
    return params
  }

  // ── Fetch jobs ──
  const { data, isLoading } = useQuery({
    queryKey: ["adminJobs", activeTab, sourceFilter, page],
    queryFn: () => getAllJobsAdmin(buildParams()),
    keepPreviousData: true,
  })

  const jobs = data?.data?.jobs || []
  const pagination = data?.data?.pagination || {}

  // ── Approve ──
  const { mutate: handleApprove } = useMutation({
    mutationFn: approveJob,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminJobs"] })
      queryClient.invalidateQueries({ queryKey: ["adminAnalytics"] })
      toast.success("Job approved and is now live")
    },
    onError: (e) =>
      toast.error(e?.response?.data?.message || "Failed to approve"),
  })

  // ── Reject ──
  const { mutate: handleReject, isPending: isRejecting } = useMutation({
    mutationFn: ({ id, reason }) => rejectJob(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminJobs"] })
      queryClient.invalidateQueries({ queryKey: ["adminAnalytics"] })
      setRejectModal(null)
      setRejectReason("")
      toast.success("Job rejected")
    },
    onError: (e) =>
      toast.error(e?.response?.data?.message || "Failed to reject"),
  })

  // ── Delete ──
  const { mutate: handleDelete, isPending: isDeleting } = useMutation({
    mutationFn: deleteJob,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminJobs"] })
      queryClient.invalidateQueries({ queryKey: ["adminAnalytics"] })
      setDeleteModal(null)
      toast.success("Job deleted successfully")
    },
    onError: (e) =>
      toast.error(e?.response?.data?.message || "Failed to delete"),
  })

  const handleTabChange = (tab) => {
    setActiveTab(tab)
    setPage(1)
    setSourceFilter("")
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
          <div style={{ marginBottom: "20px" }}>
            <h1
              style={{
                fontSize: "20px",
                fontWeight: 700,
                color: "#111827",
                marginBottom: "4px",
              }}
            >
              Job Moderation
            </h1>
            <p style={{ fontSize: "14px", color: "#6b7280" }}>
              Review and manage all job postings
            </p>
          </div>

          {/* Tabs + source filter */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "16px",
            }}
          >
            {/* Tabs */}
            <div
              style={{
                display: "flex",
                gap: "2px",
                background: "#f3f4f6",
                borderRadius: "10px",
                padding: "4px",
              }}
            >
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => handleTabChange(tab.id)}
                  style={{
                    padding: "7px 16px",
                    fontSize: "13px",
                    borderRadius: "7px",
                    border: "none",
                    cursor: "pointer",
                    background:
                      activeTab === tab.id
                        ? "white"
                        : "transparent",
                    color:
                      activeTab === tab.id
                        ? "#111827"
                        : "#6b7280",
                    fontWeight:
                      activeTab === tab.id ? 500 : 400,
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

            {/* Source filter — only on All Jobs tab */}
            {activeTab === "all" && (
              <div
                style={{
                  display: "flex",
                  gap: "4px",
                }}
              >
                {[
                  { id: "", label: "All" },
                  { id: "portal", label: "Portal" },
                  { id: "aggregated", label: "External" },
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => {
                      setSourceFilter(f.id)
                      setPage(1)
                    }}
                    style={{
                      padding: "6px 12px",
                      fontSize: "12px",
                      borderRadius: "8px",
                      border: "1px solid #e5e7eb",
                      background:
                        sourceFilter === f.id
                          ? "#111827"
                          : "white",
                      color:
                        sourceFilter === f.id
                          ? "white"
                          : "#6b7280",
                      cursor: "pointer",
                      transition: "all 0.15s",
                    }}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Table */}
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
                gridTemplateColumns:
                  "2fr 1fr 1fr 1fr 1fr 1.5fr",
                padding: "10px 16px",
                background: "#f9fafb",
                borderBottom: "1px solid #e5e7eb",
              }}
            >
              {[
                "Job",
                "Source",
                "Recruiter",
                "Trust",
                "Status",
                "Actions",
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
                  style={{
                    animation: "spin 1s linear infinite",
                  }}
                />
              </div>
            )}

            {/* Empty */}
            {!isLoading && jobs.length === 0 && (
              <div
                style={{
                  textAlign: "center",
                  padding: "50px",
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
                    fontSize: "14px",
                    fontWeight: 500,
                    color: "#111827",
                    marginBottom: "4px",
                  }}
                >
                  {activeTab === "pending"
                    ? "No pending jobs"
                    : "No jobs found"}
                </p>
                <p style={{ fontSize: "13px" }}>
                  {activeTab === "pending"
                    ? "All jobs have been reviewed"
                    : "Try a different filter"}
                </p>
              </div>
            )}

            {/* Job rows */}
            {!isLoading &&
              jobs.map((job, i) => (
                <div
                  key={job._id}
                  style={{
                    display: "grid",
                    gridTemplateColumns:
                      "2fr 1fr 1fr 1fr 1fr 1.5fr",
                    padding: "12px 16px",
                    borderBottom:
                      i < jobs.length - 1
                        ? "1px solid #f3f4f6"
                        : "none",
                    alignItems: "center",
                  }}
                >
                  {/* Job info */}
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
                      {job.location} · {timeAgo(job.createdAt)}
                    </p>
                    {job.reportCount > 0 && (
                      <div
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "3px",
                          fontSize: "10px",
                          color: "#b91c1c",
                          marginTop: "2px",
                        }}
                      >
                        <IconAlertCircle size={11} />
                        {job.reportCount} report
                        {job.reportCount > 1 ? "s" : ""}
                      </div>
                    )}
                  </div>

                  {/* Source */}
                  <SourceBadge source={job.source} />

                  {/* Recruiter */}
                  <div>
                    <p
                      style={{
                        fontSize: "12px",
                        color: "#374151",
                        marginBottom: "1px",
                      }}
                    >
                      {job.createdBy?.name || "—"}
                    </p>
                    <p
                      style={{
                        fontSize: "11px",
                        color: "#9ca3af",
                      }}
                    >
                      {job.createdBy?.company?.name}
                    </p>
                  </div>

                  {/* Trust score */}
                  <span
                    style={{
                      fontSize: "13px",
                      fontWeight: 500,
                      color:
                        (job.createdBy?.trustScore || 0) >= 70
                          ? "#15803d"
                          : (job.createdBy?.trustScore || 0) >= 40
                          ? "#a16207"
                          : "#b91c1c",
                    }}
                  >
                    {job.createdBy?.trustScore ?? "—"}
                  </span>

                  {/* Status */}
                  <StatusBadge status={job.status} />

                  {/* Actions */}
                  <div
                    style={{
                      display: "flex",
                      gap: "6px",
                      alignItems: "center",
                      flexWrap: "wrap",
                    }}
                  >
                    {/* Pending actions */}
                    {job.status === "pending" && (
                      <>
                        <button
                          onClick={() => handleApprove(job._id)}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "3px",
                            fontSize: "11px",
                            padding: "4px 8px",
                            borderRadius: "6px",
                            border: "none",
                            background: "#dcfce7",
                            color: "#15803d",
                            cursor: "pointer",
                            fontWeight: 500,
                          }}
                        >
                          <IconCheck size={11} />
                          Approve
                        </button>
                        <button
                          onClick={() => setRejectModal(job)}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "3px",
                            fontSize: "11px",
                            padding: "4px 8px",
                            borderRadius: "6px",
                            border: "none",
                            background: "#fee2e2",
                            color: "#b91c1c",
                            cursor: "pointer",
                            fontWeight: 500,
                          }}
                        >
                          <IconX size={11} />
                          Reject
                        </button>
                      </>
                    )}

                    {/* Delete — always available for portal jobs */}
                    {job.source === "portal" && (
                      <button
                        onClick={() => setDeleteModal(job)}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "3px",
                          fontSize: "11px",
                          padding: "4px 8px",
                          borderRadius: "6px",
                          border: "1px solid #e5e7eb",
                          background: "white",
                          color: "#9ca3af",
                          cursor: "pointer",
                        }}
                        title="Delete job"
                      >
                        <IconTrash size={11} />
                        Delete
                      </button>
                    )}

                    {/* External job link */}
                    {job.source === "aggregated" &&
                      job.applyUrl && (
                        <a
                          href={job.applyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "3px",
                            fontSize: "11px",
                            color: "#9ca3af",
                            textDecoration: "none",
                          }}
                        >
                          <IconExternalLink size={11} />
                          View
                        </a>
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

      {/* ── Reject modal ── */}
      {rejectModal && (
        <>
          <div
            onClick={() => {
              setRejectModal(null)
              setRejectReason("")
            }}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.4)",
              zIndex: 40,
            }}
          />
          <div
            style={{
              position: "fixed",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              background: "white",
              borderRadius: "16px",
              padding: "24px",
              width: "100%",
              maxWidth: "400px",
              zIndex: 50,
              boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
            }}
          >
            <h3
              style={{
                fontSize: "16px",
                fontWeight: 600,
                color: "#111827",
                marginBottom: "4px",
              }}
            >
              Reject job
            </h3>
            <p
              style={{
                fontSize: "13px",
                color: "#6b7280",
                marginBottom: "16px",
              }}
            >
              Rejecting{" "}
              <strong>"{rejectModal.title}"</strong>. Please
              provide a reason — recruiter will be notified.
            </p>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g. Job description violates platform guidelines"
              rows={3}
              style={{
                width: "100%",
                border: "1px solid #d1d5db",
                borderRadius: "8px",
                padding: "10px 12px",
                fontSize: "13px",
                color: "#374151",
                outline: "none",
                resize: "none",
                boxSizing: "border-box",
                fontFamily: "inherit",
                marginBottom: "14px",
              }}
            />
            <div style={{ display: "flex", gap: "10px" }}>
              <button
                onClick={() => {
                  setRejectModal(null)
                  setRejectReason("")
                }}
                style={{
                  flex: 1,
                  padding: "10px",
                  borderRadius: "8px",
                  border: "1px solid #d1d5db",
                  background: "white",
                  fontSize: "13px",
                  color: "#374151",
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (!rejectReason.trim()) {
                    toast.error("Please provide a reason")
                    return
                  }
                  handleReject({
                    id: rejectModal._id,
                    reason: rejectReason,
                  })
                }}
                disabled={isRejecting}
                style={{
                  flex: 2,
                  padding: "10px",
                  borderRadius: "8px",
                  border: "none",
                  background: "#ef4444",
                  color: "white",
                  fontSize: "13px",
                  fontWeight: 500,
                  cursor: isRejecting
                    ? "not-allowed"
                    : "pointer",
                }}
              >
                {isRejecting ? "Rejecting..." : "Reject job"}
              </button>
            </div>
          </div>
        </>
      )}

      {/* ── Delete confirmation modal ── */}
      {deleteModal && (
        <>
          <div
            onClick={() => setDeleteModal(null)}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.4)",
              zIndex: 40,
            }}
          />
          <div
            style={{
              position: "fixed",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              background: "white",
              borderRadius: "16px",
              padding: "24px",
              width: "100%",
              maxWidth: "380px",
              zIndex: 50,
              boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
            }}
          >
            <div
              style={{
                width: "44px",
                height: "44px",
                borderRadius: "50%",
                background: "#fee2e2",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 14px",
              }}
            >
              <IconTrash size={20} style={{ color: "#b91c1c" }} />
            </div>
            <h3
              style={{
                fontSize: "16px",
                fontWeight: 600,
                color: "#111827",
                marginBottom: "6px",
                textAlign: "center",
              }}
            >
              Delete this job?
            </h3>
            <p
              style={{
                fontSize: "13px",
                color: "#6b7280",
                marginBottom: "20px",
                textAlign: "center",
                lineHeight: 1.5,
              }}
            >
              "{deleteModal.title}" and all its applications
              will be permanently deleted. This cannot be undone.
            </p>
            <div style={{ display: "flex", gap: "10px" }}>
              <button
                onClick={() => setDeleteModal(null)}
                style={{
                  flex: 1,
                  padding: "10px",
                  borderRadius: "8px",
                  border: "1px solid #d1d5db",
                  background: "white",
                  fontSize: "13px",
                  color: "#374151",
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteModal._id)}
                disabled={isDeleting}
                style={{
                  flex: 2,
                  padding: "10px",
                  borderRadius: "8px",
                  border: "none",
                  background: "#ef4444",
                  color: "white",
                  fontSize: "13px",
                  fontWeight: 500,
                  cursor: isDeleting
                    ? "not-allowed"
                    : "pointer",
                }}
              >
                {isDeleting ? "Deleting..." : "Yes, delete"}
              </button>
            </div>
          </div>
        </>
      )}

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}

export default AdminJobs