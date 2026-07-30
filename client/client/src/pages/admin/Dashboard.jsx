import { Link } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import {
  IconUsers,
  IconBriefcase,
  IconUserCheck,
  IconFileText,
  IconLoader2,
  IconChevronRight,
  IconAlertTriangle,
  IconClock,
} from "@tabler/icons-react"
import { getAnalytics } from "../../services/admin.service"
import Sidebar from "../../components/layout/Sidebar"

const AdminDashboard = () => {
  const { data, isLoading } = useQuery({
    queryKey: ["adminAnalytics"],
    queryFn: getAnalytics,
  })

  const analytics = data?.data || {}
  const users = analytics.users || {}
  const recruiters = analytics.recruiters || {}
  const jobs = analytics.jobs || {}
  const applications = analytics.applications || {}

  // ── Top stat cards ──
  const topStats = [
    {
      label: "Total candidates",
      value: users.total || 0,
      sub: `+${users.newThisWeek || 0} this week`,
      subColor: "#15803d",
      icon: <IconUsers size={20} />,
      iconBg: "#dbeafe",
      iconColor: "#1d4ed8",
    },
    {
      label: "Total recruiters",
      value: recruiters.total || 0,
      sub: `${recruiters.pending || 0} pending`,
      subColor:
        recruiters.pending > 0 ? "#a16207" : "#9ca3af",
      icon: <IconUserCheck size={20} />,
      iconBg: "#dcfce7",
      iconColor: "#15803d",
    },
    {
      label: "Total jobs",
      value: jobs.total || 0,
      sub: `${jobs.active || 0} active`,
      subColor: "#15803d",
      icon: <IconBriefcase size={20} />,
      iconBg: "#f3e8ff",
      iconColor: "#7c3aed",
    },
    {
      label: "Applications",
      value: applications.total || 0,
      sub: `${jobs.pending || 0} jobs pending`,
      subColor:
        jobs.pending > 0 ? "#a16207" : "#9ca3af",
      icon: <IconFileText size={20} />,
      iconBg: "#fef9c3",
      iconColor: "#a16207",
    },
  ]

  // ── Applications by status for bar chart ──
  const appStatus = applications.byStatus || {}
  const statusBars = [
    { key: "applied", label: "Applied", color: "#6b7280" },
    { key: "under_review", label: "Review", color: "#a16207" },
    { key: "shortlisted", label: "Shortlisted", color: "#7c3aed" },
    { key: "interview_scheduled", label: "Interview", color: "#4338ca" },
    { key: "offered", label: "Offered", color: "#15803d" },
    { key: "rejected", label: "Rejected", color: "#b91c1c" },
    { key: "withdrawn", label: "Withdrawn", color: "#9ca3af" },
  ]

  const maxVal = Math.max(
    ...statusBars.map((b) => appStatus[b.key] || 0),
    1
  )

  // ── Quick action cards ──
  const actionCards = [
    {
      label: "Pending recruiters",
      value: recruiters.pending || 0,
      link: "/admin/recruiters",
      icon: <IconClock size={18} />,
      bg: "#fef9c3",
      color: "#a16207",
      urgent: (recruiters.pending || 0) > 0,
    },
    {
      label: "Pending jobs",
      value: jobs.pending || 0,
      link: "/admin/jobs",
      icon: <IconClock size={18} />,
      bg: "#fef9c3",
      color: "#a16207",
      urgent: (jobs.pending || 0) > 0,
    },
    {
      label: "Suspended recruiters",
      value: recruiters.suspended || 0,
      link: "/admin/recruiters",
      icon: <IconAlertTriangle size={18} />,
      bg: "#fee2e2",
      color: "#b91c1c",
      urgent: false,
    },
    {
      label: "Blocked users",
      value: users.blocked || 0,
      link: "/admin/users",
      icon: <IconUsers size={18} />,
      bg: "#f3f4f6",
      color: "#4b5563",
      urgent: false,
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
            <h1
              style={{
                fontSize: "20px",
                fontWeight: 700,
                color: "#111827",
                marginBottom: "4px",
              }}
            >
              Analytics
            </h1>
            <p style={{ fontSize: "14px", color: "#6b7280" }}>
              Platform overview and moderation summary
            </p>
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

          {!isLoading && (
            <>
              {/* Top stat cards */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(4, 1fr)",
                  gap: "12px",
                  marginBottom: "20px",
                }}
              >
                {topStats.map((stat) => (
                  <div
                    key={stat.label}
                    style={{
                      background: "white",
                      border: "1px solid #e5e7eb",
                      borderRadius: "12px",
                      padding: "16px",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        marginBottom: "12px",
                      }}
                    >
                      <div
                        style={{
                          width: "36px",
                          height: "36px",
                          borderRadius: "8px",
                          background: stat.iconBg,
                          color: stat.iconColor,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        {stat.icon}
                      </div>
                    </div>
                    <div
                      style={{
                        fontSize: "24px",
                        fontWeight: 700,
                        color: "#111827",
                        marginBottom: "2px",
                      }}
                    >
                      {stat.value.toLocaleString()}
                    </div>
                    <div
                      style={{
                        fontSize: "12px",
                        color: "#9ca3af",
                        marginBottom: "4px",
                      }}
                    >
                      {stat.label}
                    </div>
                    <div
                      style={{
                        fontSize: "11px",
                        color: stat.subColor,
                        fontWeight: 500,
                      }}
                    >
                      {stat.sub}
                    </div>
                  </div>
                ))}
              </div>

              {/* Second row stats */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(4, 1fr)",
                  gap: "10px",
                  marginBottom: "20px",
                }}
              >
                {[
                  {
                    label: "Approved recruiters",
                    value: recruiters.approved || 0,
                    color: "#15803d",
                  },
                  {
                    label: "Active jobs",
                    value: jobs.active || 0,
                    color: "#1d4ed8",
                  },
                  {
                    label: "External jobs",
                    value: jobs.aggregated || 0,
                    color: "#7c3aed",
                  },
                  {
                    label: "New users this month",
                    value: users.newThisMonth || 0,
                    color: "#a16207",
                  },
                ].map((s) => (
                  <div
                    key={s.label}
                    style={{
                      background: "white",
                      border: "1px solid #e5e7eb",
                      borderRadius: "10px",
                      padding: "12px 14px",
                      textAlign: "center",
                    }}
                  >
                    <div
                      style={{
                        fontSize: "20px",
                        fontWeight: 700,
                        color: s.color,
                        marginBottom: "2px",
                      }}
                    >
                      {s.value}
                    </div>
                    <div
                      style={{
                        fontSize: "11px",
                        color: "#9ca3af",
                      }}
                    >
                      {s.label}
                    </div>
                  </div>
                ))}
              </div>

              {/* Applications bar chart */}
              <div
                style={{
                  background: "white",
                  border: "1px solid #e5e7eb",
                  borderRadius: "12px",
                  padding: "20px",
                  marginBottom: "20px",
                }}
              >
                <h3
                  style={{
                    fontSize: "14px",
                    fontWeight: 600,
                    color: "#111827",
                    marginBottom: "20px",
                  }}
                >
                  Applications by status
                </h3>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns:
                      "repeat(7, 1fr)",
                    gap: "8px",
                    alignItems: "end",
                  }}
                >
                  {statusBars.map((bar) => {
                    const val = appStatus[bar.key] || 0
                    const heightPct =
                      maxVal > 0 ? (val / maxVal) * 100 : 0

                    return (
                      <div
                        key={bar.key}
                        style={{ textAlign: "center" }}
                      >
                        {/* Value label */}
                        <div
                          style={{
                            fontSize: "12px",
                            fontWeight: 500,
                            color: "#374151",
                            marginBottom: "4px",
                          }}
                        >
                          {val}
                        </div>

                        {/* Bar */}
                        <div
                          style={{
                            height: "80px",
                            background: "#f3f4f6",
                            borderRadius: "6px",
                            display: "flex",
                            alignItems: "flex-end",
                            overflow: "hidden",
                            marginBottom: "6px",
                          }}
                        >
                          <div
                            style={{
                              width: "100%",
                              height: `${Math.max(
                                heightPct,
                                val > 0 ? 5 : 0
                              )}%`,
                              background: bar.color,
                              borderRadius: "4px 4px 0 0",
                              transition: "height 0.4s ease",
                            }}
                          />
                        </div>

                        {/* Label */}
                        <div
                          style={{
                            fontSize: "10px",
                            color: "#9ca3af",
                            lineHeight: 1.3,
                          }}
                        >
                          {bar.label}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Quick action cards */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(4, 1fr)",
                  gap: "10px",
                }}
              >
                {actionCards.map((card) => (
                  <Link
                    key={card.label}
                    to={card.link}
                    style={{
                      textDecoration: "none",
                      display: "block",
                    }}
                  >
                    <div
                      style={{
                        background: "white",
                        border: `1px solid ${
                          card.urgent ? "#fde047" : "#e5e7eb"
                        }`,
                        borderRadius: "10px",
                        padding: "14px",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        transition: "box-shadow 0.15s",
                        cursor: "pointer",
                      }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.boxShadow =
                          "0 2px 8px rgba(0,0,0,0.06)")
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.boxShadow = "none")
                      }
                    >
                      <div>
                        <div
                          style={{
                            fontSize: "20px",
                            fontWeight: 700,
                            color: "#111827",
                            marginBottom: "2px",
                          }}
                        >
                          {card.value}
                        </div>
                        <div
                          style={{
                            fontSize: "11px",
                            color: "#6b7280",
                          }}
                        >
                          {card.label}
                        </div>
                      </div>
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "flex-end",
                          gap: "8px",
                        }}
                      >
                        <div
                          style={{
                            width: "30px",
                            height: "30px",
                            borderRadius: "8px",
                            background: card.bg,
                            color: card.color,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          {card.icon}
                        </div>
                        <IconChevronRight
                          size={14}
                          style={{ color: "#d1d5db" }}
                        />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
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

export default AdminDashboard