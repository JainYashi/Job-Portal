import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import {
  IconMapPin,
  IconBriefcase,
  IconBookmark,
  IconBookmarkFilled,
  IconClock,
} from "@tabler/icons-react"
import { saveJob, unsaveJob } from "../../services/savedJob.service"
import useAuth from "../../hooks/useAuth"
import { formatSalary } from "../../utils/formatSalary"
import { timeAgo, daysLeft } from "../../utils/formatDate"
import toast from "react-hot-toast"

const JobCard = ({ job, isSaved = false }) => {
  const navigate = useNavigate()
  const { isAuthenticated, isCandidate } = useAuth()
  const queryClient = useQueryClient()
  const [saved, setSaved] = useState(isSaved)

  // Source badge config
  const sourceBadge = {
    portal: { label: "Portal Job", bg: "#dcfce7", color: "#15803d" },
    aggregated: { label: "External", bg: "#dbeafe", color: "#1d4ed8" },
  }
  const badge = sourceBadge[job.source] || sourceBadge.portal

  // Save/unsave mutation
  const { mutate: toggleSave, isPending: isSaving } = useMutation({
    mutationFn: () => (saved ? unsaveJob(job._id) : saveJob(job._id)),
    onSuccess: () => {
      setSaved(!saved)
      queryClient.invalidateQueries({ queryKey: ["savedJobs"] })
      toast.success(saved ? "Job removed from saved" : "Job saved")
    },
    onError: (error) => {
      const msg = error?.response?.data?.message || "Something went wrong"
      toast.error(msg)
    },
  })

  const handleSaveClick = (e) => {
    // Stop card click propagating when bookmark clicked
    e.stopPropagation()
    if (!isAuthenticated) {
      navigate("/auth/login")
      return
    }
    if (!isCandidate) return
    toggleSave()
  }

  const handleCardClick = () => {
    navigate(`/jobs/${job._id}`)
  }

  return (
    <div
      onClick={handleCardClick}
      style={{
        background: "white",
        border: "1px solid #e5e7eb",
        borderRadius: "12px",
        padding: "16px 18px",
        cursor: "pointer",
        transition: "border-color 0.15s, box-shadow 0.15s",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = "#9ca3af"
        e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.06)"
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = "#e5e7eb"
        e.currentTarget.style.boxShadow = "none"
      }}
    >
      {/* Top row — title + badge + bookmark */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          marginBottom: "6px",
          gap: "12px",
        }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              flexWrap: "wrap",
              marginBottom: "3px",
            }}
          >
            <h3
              style={{
                fontSize: "15px",
                fontWeight: 600,
                color: "#111827",
                margin: 0,
              }}
            >
              {job.title}
            </h3>
            {/* Source badge */}
            <span
              style={{
                fontSize: "11px",
                padding: "2px 8px",
                borderRadius: "99px",
                background: badge.bg,
                color: badge.color,
                fontWeight: 500,
                whiteSpace: "nowrap",
              }}
            >
              {badge.label}
            </span>
          </div>

          {/* Company + location + type */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              flexWrap: "wrap",
            }}
          >
            <span
              style={{
                fontSize: "13px",
                color: "#374151",
                fontWeight: 500,
              }}
            >
              {job.company}
            </span>
            <span
              style={{
                display: "flex",
                alignItems: "center",
                gap: "3px",
                fontSize: "12px",
                color: "#6b7280",
              }}
            >
              <IconMapPin size={12} />
              {job.location}
            </span>
            <span
              style={{
                display: "flex",
                alignItems: "center",
                gap: "3px",
                fontSize: "12px",
                color: "#6b7280",
                textTransform: "capitalize",
              }}
            >
              <IconBriefcase size={12} />
              {job.jobType}
            </span>
          </div>
        </div>

        {/* Right — bookmark + salary */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-end",
            gap: "6px",
            flexShrink: 0,
          }}
        >
          {/* Bookmark */}
          <button
            onClick={handleSaveClick}
            disabled={isSaving}
            style={{
              background: "none",
              border: "none",
              cursor: isCandidate || !isAuthenticated ? "pointer" : "default",
              color: saved ? "#111827" : "#9ca3af",
              padding: "2px",
              display: "flex",
              alignItems: "center",
            }}
            title={saved ? "Remove from saved" : "Save job"}
          >
            {saved ? (
              <IconBookmarkFilled size={18} />
            ) : (
              <IconBookmark size={18} />
            )}
          </button>

          {/* Salary */}
          {(job.salaryRange?.min > 0 || job.salaryRange?.max > 0) && (
            <span
              style={{
                fontSize: "12px",
                color: "#374151",
                display: "flex",
                alignItems: "center",
                gap: "2px",
              }}
            >
              {/* <IconCurrencyRupee size={12} /> */}
              {formatSalary(job.salaryRange?.min, job.salaryRange?.max)}
            </span>
          )}
        </div>
      </div>

      {/* Description preview */}
      {job.description && (
        <p
          style={{
            fontSize: "12px",
            color: "#6b7280",
            lineHeight: "1.6",
            marginBottom: "10px",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {job.description.replace(/<[^>]*>/g, "")}
        </p>
      )}

      {/* Skills */}
      {job.skillsRequired?.length > 0 && (
        <div
          style={{
            display: "flex",
            gap: "6px",
            flexWrap: "wrap",
            marginBottom: "10px",
          }}
        >
          {job.skillsRequired.slice(0, 4).map((skill) => (
            <span
              key={skill}
              style={{
                fontSize: "11px",
                padding: "3px 8px",
                borderRadius: "99px",
                border: "1px solid #e5e7eb",
                color: "#374151",
                background: "#f9fafb",
              }}
            >
              {skill}
            </span>
          ))}
          {job.skillsRequired.length > 4 && (
            <span
              style={{
                fontSize: "11px",
                padding: "3px 8px",
                borderRadius: "99px",
                border: "1px solid #e5e7eb",
                color: "#9ca3af",
              }}
            >
              +{job.skillsRequired.length - 4} more
            </span>
          )}
        </div>
      )}

      {/* Bottom row — time + expiry */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <span
          style={{
            fontSize: "11px",
            color: "#9ca3af",
            display: "flex",
            alignItems: "center",
            gap: "4px",
          }}
        >
          <IconClock size={11} />
          {timeAgo(job.createdAt)}
        </span>
        <span
          style={{
            fontSize: "11px",
            color: job.expiresAt &&
              new Date(job.expiresAt) - new Date() < 3 * 24 * 60 * 60 * 1000
                ? "#ef4444"
                : "#9ca3af",
          }}
        >
          {daysLeft(job.expiresAt)}
        </span>
      </div>
    </div>
  )
}

export default JobCard