import { useState } from "react"
import { Link } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { IconLoader2, IconArrowRight } from "@tabler/icons-react"
import { getSavedJobs } from "../../services/savedJob.service"
import JobCard from "../../components/job/JobCard"
import Sidebar from "../../components/layout/Sidebar"

const SavedJobs = () => {
  const [page, setPage] = useState(1)

  const { data, isLoading } = useQuery({
    queryKey: ["savedJobs", page],
    queryFn: () => getSavedJobs({ page, limit: 10 }),
    keepPreviousData: true,
  })

  const saved = data?.data

  const jobs =
    saved?.savedJobs?.map((item) => ({
      ...item.job,
      _savedId: item._id,
    })) || []

  const pagination = saved?.pagination || {}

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
                fontSize: "22px",
                fontWeight: 700,
                color: "#111827",
                marginBottom: "4px",
              }}
            >
              Saved Jobs
            </h1>

            <p
              style={{
                fontSize: "14px",
                color: "#6b7280",
              }}
            >
              Jobs you've bookmarked for later.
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

          {/* Empty */}
          {!isLoading && jobs.length === 0 && (
            <div
              style={{
                textAlign: "center",
                padding: "60px 20px",
                color: "#6b7280",
              }}
            >
              <p
                style={{
                  fontSize: "16px",
                  fontWeight: 600,
                  color: "#111827",
                  marginBottom: "8px",
                }}
              >
                No saved jobs yet
              </p>

              <p
                style={{
                  fontSize: "13px",
                  marginBottom: "18px",
                }}
              >
                Bookmark jobs you're interested in and they'll appear here.
              </p>

              <Link
                to="/jobs"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "9px 16px",
                  border: "1px solid #d1d5db",
                  borderRadius: "8px",
                  textDecoration: "none",
                  color: "#111827",
                  fontSize: "13px",
                  fontWeight: 500,
                  background: "white",
                }}
              >
                Browse Jobs
                <IconArrowRight size={15} />
              </Link>
            </div>
          )}

          {/* Job cards */}
          {!isLoading && jobs.length > 0 && (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "10px",
                marginBottom: "20px",
              }}
            >
              {jobs.map((job) => (
                <JobCard
                  key={job._id}
                  job={job}
                  isSaved={true}
                />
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
                gap: "8px",
                marginTop: "10px",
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
                  cursor: page === 1 ? "not-allowed" : "pointer",
                  color: page === 1 ? "#d1d5db" : "#374151",
                }}
              >
                Previous
              </button>

              <span
                style={{
                  fontSize: "13px",
                  color: "#6b7280",
                }}
              >
                Page {page} of {pagination.totalPages}
              </span>

              <button
                onClick={() =>
                  setPage((p) =>
                    Math.min(p + 1, pagination.totalPages)
                  )
                }
                disabled={page === pagination.totalPages}
                style={{
                  padding: "6px 12px",
                  borderRadius: "8px",
                  border: "1px solid #e5e7eb",
                  background: "white",
                  cursor:
                    page === pagination.totalPages
                      ? "not-allowed"
                      : "pointer",
                  color:
                    page === pagination.totalPages
                      ? "#d1d5db"
                      : "#374151",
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

export default SavedJobs