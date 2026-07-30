import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import {
  IconLoader2,
  IconCheck,
  IconX,
  IconPlayerPause,
  IconPlayerPlay,
  IconAdjustments,
} from "@tabler/icons-react"
import {
  getAllRecruiters,
  approveRecruiter,
  rejectRecruiter,
  adjustTrustScore,
  suspendRecruiter,
  unsuspendRecruiter,
} from "../../services/admin.service"
import Sidebar from "../../components/layout/Sidebar"
import { timeAgo } from "../../utils/formatDate"
import toast from "react-hot-toast"

// ── Status badge ──
const StatusBadge = ({ status }) => {
  const config = {
    pending: { bg: "#fef9c3", color: "#a16207", label: "Pending" },
    approved: { bg: "#dcfce7", color: "#15803d", label: "Approved" },
    rejected: { bg: "#fee2e2", color: "#b91c1c", label: "Rejected" },
    suspended: { bg: "#f3f4f6", color: "#4b5563", label: "Suspended" },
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
      }}
    >
      {c.label}
    </span>
  )
}

const STATUS_TABS = [
  { id: "pending", label: "Pending" },
  { id: "approved", label: "Approved" },
  { id: "rejected", label: "Rejected" },
  { id: "suspended", label: "Suspended" },
]

const AdminRecruiters = () => {
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] = useState("pending")
  const [page, setPage] = useState(1)

  // ── Reject modal state ──
  const [rejectModal, setRejectModal] = useState(null)
  const [rejectReason, setRejectReason] = useState("")

  // ── Trust score edit state ──
  const [editingTrust, setEditingTrust] = useState(null)
  const [trustValue, setTrustValue] = useState("")

  // ── Fetch recruiters ──
  const { data, isLoading } = useQuery({
    queryKey: ["adminRecruiters", activeTab, page],
    queryFn: () =>
      getAllRecruiters({ status: activeTab, page, limit: 15 }),
    keepPreviousData: true,
  })

  const recruiters = data?.data?.recruiters || []
  const pagination = data?.data?.pagination || {}

  // ── Approve ──
  const { mutate: handleApprove } = useMutation({
    mutationFn: approveRecruiter,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminRecruiters"] })
      queryClient.invalidateQueries({ queryKey: ["adminAnalytics"] })
      toast.success("Recruiter approved")
    },
    onError: (e) =>
      toast.error(e?.response?.data?.message || "Failed to approve"),
  })

  // ── Reject ──
  const { mutate: handleReject, isPending: isRejecting } = useMutation({
    mutationFn: ({ id, reason }) => rejectRecruiter(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminRecruiters"] })
      queryClient.invalidateQueries({ queryKey: ["adminAnalytics"] })
      setRejectModal(null)
      setRejectReason("")
      toast.success("Recruiter rejected")
    },
    onError: (e) =>
      toast.error(e?.response?.data?.message || "Failed to reject"),
  })

  // ── Trust score ──
  const { mutate: handleTrustScore } = useMutation({
    mutationFn: ({ id, score }) => adjustTrustScore(id, score),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminRecruiters"] })
      setEditingTrust(null)
      setTrustValue("")
      toast.success("Trust score updated")
    },
    onError: (e) =>
      toast.error(e?.response?.data?.message || "Failed to update"),
  })

  // ── Suspend ──
  const { mutate: handleSuspend } = useMutation({
    mutationFn: suspendRecruiter,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminRecruiters"] })
      queryClient.invalidateQueries({ queryKey: ["adminAnalytics"] })
      toast.success("Recruiter suspended")
    },
    onError: (e) =>
      toast.error(e?.response?.data?.message || "Failed to suspend"),
  })

  // ── Unsuspend ──
  const { mutate: handleUnsuspend } = useMutation({
    mutationFn: unsuspendRecruiter,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminRecruiters"] })
      queryClient.invalidateQueries({ queryKey: ["adminAnalytics"] })
      toast.success("Recruiter unsuspended")
    },
    onError: (e) =>
      toast.error(e?.response?.data?.message || "Failed to unsuspend"),
  })

  const handleTabChange = (tab) => {
    setActiveTab(tab)
    setPage(1)
    setEditingTrust(null)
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
              Recruiters
            </h1>
            <p style={{ fontSize: "14px", color: "#6b7280" }}>
              Manage recruiter accounts and trust scores
            </p>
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
            {STATUS_TABS.map((tab) => (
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
                gridTemplateColumns: "2fr 1.5fr 1fr 1fr 2fr",
                padding: "10px 16px",
                background: "#f9fafb",
                borderBottom: "1px solid #e5e7eb",
              }}
            >
              {[
                "Recruiter",
                "Company",
                "Trust",
                "Auto",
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
                  style={{ animation: "spin 1s linear infinite" }}
                />
              </div>
            )}

            {/* Empty */}
            {!isLoading && recruiters.length === 0 && (
              <div
                style={{
                  textAlign: "center",
                  padding: "50px",
                  color: "#6b7280",
                  fontSize: "14px",
                }}
              >
                No {activeTab} recruiters
              </div>
            )}

            {/* Rows */}
            {!isLoading &&
              recruiters.map((rec, i) => (
                <div
                  key={rec._id}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "2fr 1.5fr 1fr 1fr 2fr",
                    padding: "12px 16px",
                    borderBottom:
                      i < recruiters.length - 1
                        ? "1px solid #f3f4f6"
                        : "none",
                    alignItems: "center",
                  }}
                >
                  {/* Recruiter info */}
                  <div>
                    <p
                      style={{
                        fontSize: "13px",
                        fontWeight: 500,
                        color: "#111827",
                        marginBottom: "2px",
                      }}
                    >
                      {rec.name}
                    </p>
                    <p
                      style={{
                        fontSize: "11px",
                        color: "#9ca3af",
                      }}
                    >
                      {rec.email}
                    </p>
                    <p
                      style={{
                        fontSize: "11px",
                        color: "#9ca3af",
                      }}
                    >
                      {timeAgo(rec.createdAt)}
                    </p>
                  </div>

                  {/* Company */}
                  <div>
                    <p
                      style={{
                        fontSize: "13px",
                        color: "#374151",
                        marginBottom: "2px",
                      }}
                    >
                      {rec.company?.name}
                    </p>
                    <p
                      style={{
                        fontSize: "11px",
                        color: "#9ca3af",
                      }}
                    >
                      {rec.company?.website}
                    </p>
                  </div>

                  {/* Trust score */}
                  <div>
                    {editingTrust === rec._id ? (
                      <div
                        style={{
                          display: "flex",
                          gap: "4px",
                          alignItems: "center",
                        }}
                      >
                        <input
                          type="number"
                          value={trustValue}
                          onChange={(e) =>
                            setTrustValue(e.target.value)
                          }
                          min={0}
                          max={100}
                          style={{
                            width: "52px",
                            border: "1px solid #d1d5db",
                            borderRadius: "6px",
                            padding: "4px 6px",
                            fontSize: "12px",
                            outline: "none",
                          }}
                        />
                        <button
                          onClick={() =>
                            handleTrustScore({
                              id: rec._id,
                              score: Number(trustValue),
                            })
                          }
                          style={{
                            background: "#111827",
                            color: "white",
                            border: "none",
                            borderRadius: "6px",
                            width: "22px",
                            height: "22px",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <IconCheck size={12} />
                        </button>
                        <button
                          onClick={() => setEditingTrust(null)}
                          style={{
                            background: "#f3f4f6",
                            color: "#6b7280",
                            border: "none",
                            borderRadius: "6px",
                            width: "22px",
                            height: "22px",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <IconX size={12} />
                        </button>
                      </div>
                    ) : (
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                        }}
                      >
                        <span
                          style={{
                            fontSize: "13px",
                            fontWeight: 500,
                            color:
                              rec.trustScore >= 70
                                ? "#15803d"
                                : rec.trustScore >= 40
                                ? "#a16207"
                                : "#b91c1c",
                          }}
                        >
                          {rec.trustScore}
                        </span>
                        {activeTab === "approved" && (
                          <button
                            onClick={() => {
                              setEditingTrust(rec._id)
                              setTrustValue(rec.trustScore)
                            }}
                            style={{
                              background: "none",
                              border: "none",
                              cursor: "pointer",
                              color: "#9ca3af",
                              padding: 0,
                              display: "flex",
                            }}
                            title="Adjust trust score"
                          >
                            <IconAdjustments size={13} />
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Auto approval status */}
                  <div>
                    <StatusBadge status={rec.status} />
                  </div>

                  {/* Actions */}
                  <div
                    style={{
                      display: "flex",
                      gap: "8px",
                      alignItems: "center",
                      flexWrap: "wrap",
                    }}
                  >
                    {/* Pending actions */}
                    {activeTab === "pending" && (
                      <>
                        <button
                          onClick={() => handleApprove(rec._id)}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "4px",
                            fontSize: "12px",
                            padding: "5px 10px",
                            borderRadius: "6px",
                            border: "none",
                            background: "#dcfce7",
                            color: "#15803d",
                            cursor: "pointer",
                            fontWeight: 500,
                          }}
                        >
                          <IconCheck size={12} />
                          Approve
                        </button>
                        <button
                          onClick={() => setRejectModal(rec)}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "4px",
                            fontSize: "12px",
                            padding: "5px 10px",
                            borderRadius: "6px",
                            border: "none",
                            background: "#fee2e2",
                            color: "#b91c1c",
                            cursor: "pointer",
                            fontWeight: 500,
                          }}
                        >
                          <IconX size={12} />
                          Reject
                        </button>
                      </>
                    )}

                    {/* Approved actions */}
                    {activeTab === "approved" && (
                      <button
                        onClick={() => handleSuspend(rec._id)}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "4px",
                          fontSize: "12px",
                          padding: "5px 10px",
                          borderRadius: "6px",
                          border: "1px solid #e5e7eb",
                          background: "white",
                          color: "#374151",
                          cursor: "pointer",
                        }}
                      >
                        <IconPlayerPause size={12} />
                        Suspend
                      </button>
                    )}

                    {/* Suspended actions */}
                    {activeTab === "suspended" && (
                      <button
                        onClick={() => handleUnsuspend(rec._id)}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "4px",
                          fontSize: "12px",
                          padding: "5px 10px",
                          borderRadius: "6px",
                          border: "1px solid #e5e7eb",
                          background: "white",
                          color: "#374151",
                          cursor: "pointer",
                        }}
                      >
                        <IconPlayerPlay size={12} />
                        Unsuspend
                      </button>
                    )}

                    {/* Rejected — show reason */}
                    {activeTab === "rejected" &&
                      rec.rejectionReason && (
                        <span
                          style={{
                            fontSize: "11px",
                            color: "#9ca3af",
                            fontStyle: "italic",
                          }}
                        >
                          {rec.rejectionReason}
                        </span>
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
              Reject recruiter
            </h3>
            <p
              style={{
                fontSize: "13px",
                color: "#6b7280",
                marginBottom: "16px",
              }}
            >
              Rejecting{" "}
              <strong>{rejectModal.name}</strong> from{" "}
              {rejectModal.company?.name}. Please provide a reason.
            </p>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g. Could not verify company details"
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
                  cursor: isRejecting ? "not-allowed" : "pointer",
                }}
              >
                {isRejecting ? "Rejecting..." : "Confirm rejection"}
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

export default AdminRecruiters