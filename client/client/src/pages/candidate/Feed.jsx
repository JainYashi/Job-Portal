import { useState } from "react"
import { Link } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import {
  IconLoader2,
  IconSparkles,
  IconArrowRight,
} from "@tabler/icons-react"
import { getJobFeed } from "../../services/job.service"
import { getSavedJobs } from "../../services/savedJob.service"
import { getAllJobs } from "../../services/job.service"
import useAuth from "../../hooks/useAuth"
import JobCard from "../../components/job/JobCard"
import Sidebar from "../../components/layout/Sidebar"

const TABS = ["For You", "All Jobs", "Saved"]

const Feed = () => {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState("For You")
  const [page, setPage] = useState(1)

  const hasSkills = user?.profile?.skills?.length > 0
  const hasResume = !!user?.profile?.resume?.url

  // ── For You tab — personalized feed ──
  const {
    data: feedData,
    isLoading: feedLoading,
  } = useQuery({
    queryKey: ["feed", page],
    queryFn: () => getJobFeed({ page, limit: 10 }),
    enabled: activeTab === "For You",
    keepPreviousData: true,
  })

  // ── All Jobs tab ──
  const {
    data: allJobsData,
    isLoading: allLoading,
  } = useQuery({
    queryKey: ["allJobsFeed", page],
    queryFn: () => getAllJobs({ page, limit: 10 }),
    enabled: activeTab === "All Jobs",
    keepPreviousData: true,
  })

  // ── Saved tab ──
  const {
    data: savedData,
    isLoading: savedLoading,
  } = useQuery({
    queryKey: ["savedJobs", page],
    queryFn: () => getSavedJobs({ page, limit: 10 }),
    enabled: activeTab === "Saved",
    keepPreviousData: true,
  })

  // Pick active data based on tab
  const getActiveData = () => {
    if (activeTab === "For You") return feedData?.data
    if (activeTab === "All Jobs") return allJobsData?.data
    if (activeTab === "Saved") {
      // Saved returns { savedJobs, pagination }
      const saved = savedData?.data
      return {
        jobs: saved?.savedJobs?.map((s) => ({
          ...s.job,
          _savedId: s._id,
        })) || [],
        isPersonalized: false,
        pagination: saved?.pagination || {},
      }
    }
    return null
  }

  const isLoading =
    (activeTab === "For You" && feedLoading) ||
    (activeTab === "All Jobs" && allLoading) ||
    (activeTab === "Saved" && savedLoading)

  const activeData = getActiveData()
  const jobs = activeData?.jobs || []
  const isPersonalized = activeData?.isPersonalized
  const pagination = activeData?.pagination || {}

  const handleTabChange = (tab) => {
    setActiveTab(tab)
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
        {/* Sidebar */}
        <Sidebar />

        {/* Main content */}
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
              Hello, {user?.name?.split(" ")[0]} 👋
            </h1>
            <p style={{ fontSize: "14px", color: "#6b7280" }}>
              Here are the latest opportunities for you
            </p>
          </div>

          {/* Profile incomplete banner */}
          {(!hasSkills || !hasResume) && (
            <div
              style={{
                background: "#fefce8",
                border: "1px solid #fde047",
                borderRadius: "10px",
                padding: "12px 16px",
                marginBottom: "16px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "12px",
              }}
            >
              <div>
                <p
                  style={{
                    fontSize: "13px",
                    fontWeight: 500,
                    color: "#854d0e",
                    marginBottom: "2px",
                  }}
                >
                  Complete your profile
                </p>
                <p style={{ fontSize: "12px", color: "#a16207" }}>
                  {!hasSkills && !hasResume
                    ? "Add your skills and upload a resume to get personalized recommendations"
                    : !hasSkills
                    ? "Add your skills to get personalized job recommendations"
                    : "Upload a resume to start applying to jobs"}
                </p>
              </div>
              <Link
                to="/profile"
                style={{
                  fontSize: "12px",
                  fontWeight: 500,
                  color: "#854d0e",
                  background: "#fef9c3",
                  border: "1px solid #fde047",
                  borderRadius: "8px",
                  padding: "6px 12px",
                  textDecoration: "none",
                  whiteSpace: "nowrap",
                }}
              >
                Update profile
              </Link>
            </div>
          )}

          {/* Tabs */}
          <div
            style={{
              display: "flex",
              gap: "2px",
              background: "#f3f4f6",
              borderRadius: "10px",
              padding: "4px",
              marginBottom: "16px",
              width: "fit-content",
            }}
          >
            {TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => handleTabChange(tab)}
                style={{
                  padding: "7px 16px",
                  fontSize: "13px",
                  borderRadius: "7px",
                  border: "none",
                  cursor: "pointer",
                  transition: "all 0.15s",
                  background:
                    activeTab === tab ? "white" : "transparent",
                  color:
                    activeTab === tab ? "#111827" : "#6b7280",
                  fontWeight: activeTab === tab ? 500 : 400,
                  boxShadow:
                    activeTab === tab
                      ? "0 1px 3px rgba(0,0,0,0.08)"
                      : "none",
                }}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Personalized tag */}
          {activeTab === "For You" && isPersonalized && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                fontSize: "12px",
                color: "#6b7280",
                marginBottom: "12px",
              }}
            >
              <IconSparkles size={14} style={{ color: "#9ca3af" }} />
              Matched to your skills
            </div>
          )}

          {/* Not personalized note */}
          {activeTab === "For You" &&
            isPersonalized === false &&
            jobs.length > 0 && (
              <div
                style={{
                  fontSize: "12px",
                  color: "#9ca3af",
                  marginBottom: "12px",
                }}
              >
                Showing popular jobs — add skills to your profile for
                personalized results
              </div>
            )}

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

          {/* Empty saved */}
          {!isLoading &&
            activeTab === "Saved" &&
            jobs.length === 0 && (
              <div
                style={{
                  textAlign: "center",
                  padding: "60px 20px",
                  color: "#6b7280",
                }}
              >
                <p
                  style={{
                    fontSize: "15px",
                    fontWeight: 500,
                    color: "#111827",
                    marginBottom: "6px",
                  }}
                >
                  No saved jobs yet
                </p>
                <p
                  style={{
                    fontSize: "13px",
                    marginBottom: "16px",
                  }}
                >
                  Bookmark jobs you're interested in and find them
                  here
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
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "4px",
                  }}
                >
                  Browse jobs <IconArrowRight size={14} />
                </Link>
              </div>
            )}

          {/* Empty feed */}
          {!isLoading &&
            activeTab !== "Saved" &&
            jobs.length === 0 && (
              <div
                style={{
                  textAlign: "center",
                  padding: "60px 20px",
                  color: "#6b7280",
                }}
              >
                <p
                  style={{
                    fontSize: "15px",
                    fontWeight: 500,
                    color: "#111827",
                    marginBottom: "6px",
                  }}
                >
                  No jobs found
                </p>
                <p style={{ fontSize: "13px" }}>
                  Check back soon for new opportunities
                </p>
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
                  isSaved={activeTab === "Saved"}
                />
              ))}
            </div>
          )}

          {/* Pagination */}
          {!isLoading &&
            pagination.totalPages > 1 && (
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  gap: "6px",
                  marginTop: "8px",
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
                    fontSize: "13px",
                    color: page === 1 ? "#d1d5db" : "#374151",
                    cursor: page === 1 ? "not-allowed" : "pointer",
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

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}

export default Feed