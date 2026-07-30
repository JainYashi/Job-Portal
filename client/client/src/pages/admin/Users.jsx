import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import {
  IconLoader2,
  IconUsers,
  IconLock,
  IconLockOpen,
  IconSearch,
} from "@tabler/icons-react"
import {
  getAllUsers,
  blockUser,
  unblockUser,
} from "../../services/admin.service"
import Sidebar from "../../components/layout/Sidebar"
import { timeAgo } from "../../utils/formatDate"
import toast from "react-hot-toast"
import useDebounce from "../../hooks/useDebounce"

const AdminUsers = () => {
  const queryClient = useQueryClient()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [filterBlocked, setFilterBlocked] = useState("")
  const [confirmBlock, setConfirmBlock] = useState(null)

  const debouncedSearch = useDebounce(search, 400)

  // ── Fetch users ──
  const { data, isLoading } = useQuery({
    queryKey: ["adminUsers", page, filterBlocked, debouncedSearch],
    queryFn: () =>
      getAllUsers({
        page,
        limit: 15,
        isBlocked:
          filterBlocked === "" ? undefined : filterBlocked,
      }),
    keepPreviousData: true,
  })

  const users = data?.data?.users || []
  const pagination = data?.data?.pagination || {}

  // ── Block mutation ──
  const { mutate: handleBlock } = useMutation({
    mutationFn: blockUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminUsers"] })
      queryClient.invalidateQueries({ queryKey: ["adminAnalytics"] })
      setConfirmBlock(null)
      toast.success("User blocked")
    },
    onError: (e) =>
      toast.error(e?.response?.data?.message || "Failed to block"),
  })

  // ── Unblock mutation ──
  const { mutate: handleUnblock } = useMutation({
    mutationFn: unblockUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminUsers"] })
      queryClient.invalidateQueries({ queryKey: ["adminAnalytics"] })
      toast.success("User unblocked")
    },
    onError: (e) =>
      toast.error(e?.response?.data?.message || "Failed to unblock"),
  })

  // Filter users by search client-side
  const filteredUsers = debouncedSearch
    ? users.filter(
        (u) =>
          u.name
            ?.toLowerCase()
            .includes(debouncedSearch.toLowerCase()) ||
          u.email
            ?.toLowerCase()
            .includes(debouncedSearch.toLowerCase())
      )
    : users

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
              Users
            </h1>
            <p style={{ fontSize: "14px", color: "#6b7280" }}>
              Manage candidate accounts
            </p>
          </div>

          {/* Search + filter */}
          <div
            style={{
              display: "flex",
              gap: "10px",
              marginBottom: "16px",
              alignItems: "center",
            }}
          >
            {/* Search */}
            <div
              style={{ position: "relative", flex: 1 }}
            >
              <IconSearch
                size={15}
                style={{
                  position: "absolute",
                  left: "11px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "#9ca3af",
                }}
              />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setPage(1)
                }}
                placeholder="Search by name or email..."
                style={{
                  width: "100%",
                  border: "1px solid #d1d5db",
                  borderRadius: "8px",
                  padding: "9px 12px 9px 34px",
                  fontSize: "13px",
                  color: "#111827",
                  outline: "none",
                  boxSizing: "border-box",
                  background: "white",
                }}
                onFocus={(e) =>
                  (e.target.style.borderColor = "#6b7280")
                }
                onBlur={(e) =>
                  (e.target.style.borderColor = "#d1d5db")
                }
              />
            </div>

            {/* Blocked filter */}
            <div
              style={{
                display: "flex",
                gap: "4px",
              }}
            >
              {[
                { id: "", label: "All" },
                { id: "false", label: "Active" },
                { id: "true", label: "Blocked" },
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => {
                    setFilterBlocked(f.id)
                    setPage(1)
                  }}
                  style={{
                    padding: "7px 14px",
                    fontSize: "12px",
                    borderRadius: "8px",
                    border: "1px solid #e5e7eb",
                    background:
                      filterBlocked === f.id
                        ? "#111827"
                        : "white",
                    color:
                      filterBlocked === f.id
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
                gridTemplateColumns: "2fr 2fr 1fr 1fr 1fr",
                padding: "10px 16px",
                background: "#f9fafb",
                borderBottom: "1px solid #e5e7eb",
              }}
            >
              {[
                "Name",
                "Email",
                "Joined",
                "Status",
                "Action",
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
            {!isLoading && filteredUsers.length === 0 && (
              <div
                style={{
                  textAlign: "center",
                  padding: "50px",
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
                    marginBottom: "4px",
                  }}
                >
                  No users found
                </p>
                <p style={{ fontSize: "13px" }}>
                  Try adjusting your search or filter
                </p>
              </div>
            )}

            {/* User rows */}
            {!isLoading &&
              filteredUsers.map((user, i) => (
                <div
                  key={user._id}
                  style={{
                    display: "grid",
                    gridTemplateColumns:
                      "2fr 2fr 1fr 1fr 1fr",
                    padding: "12px 16px",
                    borderBottom:
                      i < filteredUsers.length - 1
                        ? "1px solid #f3f4f6"
                        : "none",
                    alignItems: "center",
                    background: user.isBlocked
                      ? "#fffbeb"
                      : "white",
                  }}
                >
                  {/* Name + avatar */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <div
                      style={{
                        width: "28px",
                        height: "28px",
                        borderRadius: "50%",
                        background: user.isBlocked
                          ? "#fee2e2"
                          : "#f3f4f6",
                        color: user.isBlocked
                          ? "#b91c1c"
                          : "#374151",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "11px",
                        fontWeight: 500,
                        flexShrink: 0,
                      }}
                    >
                      {user.name?.charAt(0)?.toUpperCase()}
                    </div>
                    <span
                      style={{
                        fontSize: "13px",
                        fontWeight: 500,
                        color: "#111827",
                      }}
                    >
                      {user.name}
                    </span>
                  </div>

                  {/* Email */}
                  <span
                    style={{
                      fontSize: "12px",
                      color: "#6b7280",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {user.email}
                  </span>

                  {/* Joined */}
                  <span
                    style={{
                      fontSize: "12px",
                      color: "#9ca3af",
                    }}
                  >
                    {timeAgo(user.createdAt)}
                  </span>

                  {/* Status */}
                  <span
                    style={{
                      fontSize: "11px",
                      padding: "3px 10px",
                      borderRadius: "99px",
                      background: user.isBlocked
                        ? "#fee2e2"
                        : "#dcfce7",
                      color: user.isBlocked
                        ? "#b91c1c"
                        : "#15803d",
                      fontWeight: 500,
                      width: "fit-content",
                    }}
                  >
                    {user.isBlocked ? "Blocked" : "Active"}
                  </span>

                  {/* Action */}
                  {user.isBlocked ? (
                    <button
                      onClick={() => handleUnblock(user._id)}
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
                        width: "fit-content",
                      }}
                    >
                      <IconLockOpen size={13} />
                      Unblock
                    </button>
                  ) : (
                    <>
                      {confirmBlock === user._id ? (
                        <div
                          style={{
                            display: "flex",
                            gap: "6px",
                          }}
                        >
                          <button
                            onClick={() =>
                              handleBlock(user._id)
                            }
                            style={{
                              fontSize: "11px",
                              padding: "4px 8px",
                              borderRadius: "6px",
                              border: "none",
                              background: "#ef4444",
                              color: "white",
                              cursor: "pointer",
                            }}
                          >
                            Confirm
                          </button>
                          <button
                            onClick={() =>
                              setConfirmBlock(null)
                            }
                            style={{
                              fontSize: "11px",
                              padding: "4px 8px",
                              borderRadius: "6px",
                              border: "1px solid #e5e7eb",
                              background: "white",
                              color: "#6b7280",
                              cursor: "pointer",
                            }}
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() =>
                            setConfirmBlock(user._id)
                          }
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "4px",
                            fontSize: "12px",
                            padding: "5px 10px",
                            borderRadius: "6px",
                            border: "1px solid #e5e7eb",
                            background: "white",
                            color: "#9ca3af",
                            cursor: "pointer",
                            width: "fit-content",
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.color =
                              "#ef4444"
                            e.currentTarget.style.borderColor =
                              "#fecaca"
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.color =
                              "#9ca3af"
                            e.currentTarget.style.borderColor =
                              "#e5e7eb"
                          }}
                        >
                          <IconLock size={13} />
                          Block
                        </button>
                      )}
                    </>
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

export default AdminUsers