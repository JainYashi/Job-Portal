import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import {
  IconLoader2,
  IconFlag,
  IconCheck,
  IconTrash,
  IconAlertTriangle,
} from "@tabler/icons-react"
import {
  getAllReports,
  dismissReport,
  actionReport,
} from "../../services/admin.service"
import Sidebar from "../../components/layout/Sidebar"
import { timeAgo } from "../../utils/formatDate"
import toast from "react-hot-toast"

const AdminReports = () => {
  const queryClient = useQueryClient()
  const [page, setPage] = useState(1)
  const [actionModal, setActionModal] = useState(null)
  const [selectedAction, setSelectedAction] = useState(
    "delete_and_warn"
  )
  const [actionNote, setActionNote] = useState("")

  // ── Fetch reports ──
  const { data, isLoading } = useQuery({
    queryKey: ["adminReports", page],
    queryFn: () => getAllReports({ page, limit: 15 }),
    keepPreviousData: true,
  })

  const reports = data?.data?.reports || []
  const pagination = data?.data?.pagination || {}

  // ── Dismiss mutation ──
  const { mutate: handleDismiss } = useMutation({
    mutationFn: dismissReport,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminReports"] })
      toast.success("Report dismissed")
    },
    onError: (e) =>
      toast.error(e?.response?.data?.message || "Failed to dismiss"),
  })

  // ── Action mutation ──
  const { mutate: handleAction, isPending: isActioning } =
    useMutation({
      mutationFn: ({ id, action, note }) =>
        actionReport(id, action, note),
      onSuccess: (_, variables) => {
        queryClient.invalidateQueries({ queryKey: ["adminReports"] })
        queryClient.invalidateQueries({
          queryKey: ["adminAnalytics"],
        })
        setActionModal(null)
        setActionNote("")
        toast.success(
          variables.action === "delete_and_suspend"
            ? "Job deleted and recruiter suspended"
            : "Job deleted and recruiter warned"
        )
      },
      onError: (e) =>
        toast.error(
          e?.response?.data?.message || "Failed to take action"
        ),
    })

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
              Reports
            </h1>
            <p style={{ fontSize: "14px", color: "#6b7280" }}>
              Reported jobs pending review
            </p>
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
                  "2fr 1.5fr 2fr 1fr 2fr",
                padding: "10px 16px",
                background: "#f9fafb",
                borderBottom: "1px solid #e5e7eb",
              }}
            >
              {[
                "Job",
                "Reported by",
                "Reason",
                "Date",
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
            {!isLoading && reports.length === 0 && (
              <div
                style={{
                  textAlign: "center",
                  padding: "60px 20px",
                  color: "#6b7280",
                }}
              >
                <IconFlag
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
                    marginBottom: "4px",
                  }}
                >
                  No pending reports
                </p>
                <p style={{ fontSize: "13px" }}>
                  All reports have been reviewed
                </p>
              </div>
            )}

            {/* Report rows */}
            {!isLoading &&
              reports.map((report, i) => (
                <div
                  key={report._id}
                  style={{
                    display: "grid",
                    gridTemplateColumns:
                      "2fr 1.5fr 2fr 1fr 2fr",
                    padding: "12px 16px",
                    borderBottom:
                      i < reports.length - 1
                        ? "1px solid #f3f4f6"
                        : "none",
                    alignItems: "center",
                  }}
                >
                  {/* Job */}
                  <div>
                    <p
                      style={{
                        fontSize: "13px",
                        fontWeight: 500,
                        color: "#111827",
                        marginBottom: "2px",
                      }}
                    >
                      {report.job?.title}
                    </p>
                    <p
                      style={{
                        fontSize: "11px",
                        color: "#9ca3af",
                      }}
                    >
                      {report.job?.company} ·{" "}
                      {report.job?.reportCount} report
                      {report.job?.reportCount > 1 ? "s" : ""}
                    </p>
                  </div>

                  {/* Reported by */}
                  <div>
                    <p
                      style={{
                        fontSize: "12px",
                        color: "#374151",
                        marginBottom: "1px",
                      }}
                    >
                      {report.reportedBy?.name}
                    </p>
                    <p
                      style={{
                        fontSize: "11px",
                        color: "#9ca3af",
                      }}
                    >
                      {report.reportedBy?.email}
                    </p>
                  </div>

                  {/* Reason */}
                  <p
                    style={{
                      fontSize: "12px",
                      color: "#374151",
                      lineHeight: 1.4,
                      overflow: "hidden",
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                    }}
                  >
                    {report.reason}
                  </p>

                  {/* Date */}
                  <span
                    style={{
                      fontSize: "12px",
                      color: "#9ca3af",
                    }}
                  >
                    {timeAgo(report.createdAt)}
                  </span>

                  {/* Actions */}
                  <div
                    style={{
                      display: "flex",
                      gap: "6px",
                      flexWrap: "wrap",
                    }}
                  >
                    {/* Take action */}
                    <button
                      onClick={() => {
                        setActionModal(report)
                        setSelectedAction("delete_and_warn")
                      }}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "4px",
                        fontSize: "11px",
                        padding: "5px 9px",
                        borderRadius: "6px",
                        border: "none",
                        background: "#fee2e2",
                        color: "#b91c1c",
                        cursor: "pointer",
                        fontWeight: 500,
                      }}
                    >
                      <IconAlertTriangle size={11} />
                      Take action
                    </button>

                    {/* Dismiss */}
                    <button
                      onClick={() => handleDismiss(report._id)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "4px",
                        fontSize: "11px",
                        padding: "5px 9px",
                        borderRadius: "6px",
                        border: "1px solid #e5e7eb",
                        background: "white",
                        color: "#6b7280",
                        cursor: "pointer",
                      }}
                    >
                      <IconCheck size={11} />
                      Dismiss
                    </button>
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

      {/* ── Action modal ── */}
      {actionModal && (
        <>
          <div
            onClick={() => setActionModal(null)}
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
              maxWidth: "420px",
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
              Take action on report
            </h3>
            <p
              style={{
                fontSize: "13px",
                color: "#6b7280",
                marginBottom: "16px",
              }}
            >
              Job:{" "}
              <strong>"{actionModal.job?.title}"</strong>
            </p>

            {/* Action selector */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "8px",
                marginBottom: "16px",
              }}
            >
              {[
                {
                  value: "delete_and_warn",
                  label: "Delete job + warn recruiter",
                  desc: "Reduces trust score by 20",
                  color: "#a16207",
                  bg: "#fef9c3",
                },
                {
                  value: "delete_and_suspend",
                  label: "Delete job + suspend recruiter",
                  desc: "Suspends account and pauses all their jobs",
                  color: "#b91c1c",
                  bg: "#fee2e2",
                },
              ].map((opt) => (
                <div
                  key={opt.value}
                  onClick={() =>
                    setSelectedAction(opt.value)
                  }
                  style={{
                    border: `2px solid ${
                      selectedAction === opt.value
                        ? opt.color
                        : "#e5e7eb"
                    }`,
                    borderRadius: "8px",
                    padding: "10px 12px",
                    cursor: "pointer",
                    background:
                      selectedAction === opt.value
                        ? opt.bg
                        : "white",
                    transition: "all 0.15s",
                  }}
                >
                  <p
                    style={{
                      fontSize: "13px",
                      fontWeight: 500,
                      color: "#111827",
                      marginBottom: "2px",
                    }}
                  >
                    {opt.label}
                  </p>
                  <p
                    style={{
                      fontSize: "11px",
                      color: "#6b7280",
                    }}
                  >
                    {opt.desc}
                  </p>
                </div>
              ))}
            </div>

            {/* Optional note */}
            <textarea
              value={actionNote}
              onChange={(e) => setActionNote(e.target.value)}
              placeholder="Internal note (optional)..."
              rows={2}
              style={{
                width: "100%",
                border: "1px solid #d1d5db",
                borderRadius: "8px",
                padding: "9px 12px",
                fontSize: "13px",
                color: "#374151",
                outline: "none",
                resize: "none",
                boxSizing: "border-box",
                fontFamily: "inherit",
                marginBottom: "14px",
              }}
            />

            {/* Buttons */}
            <div style={{ display: "flex", gap: "10px" }}>
              <button
                onClick={() => {
                  setActionModal(null)
                  setActionNote("")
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
                onClick={() =>
                  handleAction({
                    id: actionModal._id,
                    action: selectedAction,
                    note: actionNote,
                  })
                }
                disabled={isActioning}
                style={{
                  flex: 2,
                  padding: "10px",
                  borderRadius: "8px",
                  border: "none",
                  background: "#111827",
                  color: "white",
                  fontSize: "13px",
                  fontWeight: 500,
                  cursor: isActioning
                    ? "not-allowed"
                    : "pointer",
                }}
              >
                {isActioning
                  ? "Processing..."
                  : "Confirm action"}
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

export default AdminReports