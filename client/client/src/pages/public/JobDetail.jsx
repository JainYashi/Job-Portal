import { useState ,useEffect} from "react"
import { useParams, useNavigate, Link } from "react-router-dom"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import {
  IconMapPin,
  IconBriefcase,
  IconCurrencyRupee,
  IconClock,
  IconUsers,
  IconBookmark,
  IconBookmarkFilled,
  IconExternalLink,
  IconAlertCircle,
  IconLoader2,
  IconFlag,
  IconChevronRight,
  IconUpload,
  IconX,
  IconCheck,
} from "@tabler/icons-react"
import { getJobById, getAllJobs, reportJob } from "../../services/job.service"
import { applyToJob, trackExternalJob } from "../../services/application.service"
import { saveJob, unsaveJob, checkJobSaved } from "../../services/savedJob.service"
import useAuth from "../../hooks/useAuth"
import { formatSalary } from "../../utils/formatSalary"
import { timeAgo, daysLeft } from "../../utils/formatDate"
import JobCard from "../../components/job/JobCard"
import toast from "react-hot-toast"

const JobDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated, isCandidate, user } = useAuth()
  const queryClient = useQueryClient()

  // ── Apply form state ──
  const [coverLetter, setCoverLetter] = useState("")
  const [resumeFile, setResumeFile] = useState(null)
  const [applied, setApplied] = useState(false)
  const [tracked, setTracked] = useState(false)
  // Reset apply/track state when navigating to a different job
useEffect(() => {
  setApplied(false)
  setTracked(false)
  setCoverLetter("")
  setResumeFile(null)
}, [id])

  // ── Report modal state ──
  const [showReportModal, setShowReportModal] = useState(false)
  const [reportReason, setReportReason] = useState("")

  // ── Fetch job ──
  const {
    data: jobData,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["job", id],
    queryFn: () => getJobById(id),
    enabled: !!id,
  })

  const job = jobData?.data?.job

  // ── Check if saved ──
  const { data: savedData } = useQuery({
    queryKey: ["jobSaved", id],
    queryFn: () => checkJobSaved(id),
    enabled: !!id && isAuthenticated && isCandidate,
  })

  const isSaved = savedData?.data?.isSaved || false

  // ── Fetch similar jobs ──
  const { data: similarData } = useQuery({
    queryKey: ["similarJobs", job?.skillsRequired],
    queryFn: () =>
      getAllJobs({
        skills: job?.skillsRequired?.slice(0, 2).join(","),
        limit: 3,
      }),
    enabled: !!job?.skillsRequired?.length,
  })

  const similarJobs = similarData?.data?.jobs?.filter(
    (j) => j._id !== id
  ) || []

  // ── Save/unsave mutation ──
  const [saved, setSaved] = useState(isSaved)
  const { mutate: toggleSave } = useMutation({
    mutationFn: () => (saved ? unsaveJob(id) : saveJob(id)),
    onSuccess: () => {
      setSaved(!saved)
      toast.success(saved ? "Removed from saved" : "Job saved")
      queryClient.invalidateQueries({ queryKey: ["jobSaved", id] })
    },
  })

  // ── Apply mutation (portal jobs) ──
  const { mutate: handleApply, isPending: isApplying } = useMutation({
    mutationFn: applyToJob,
    onSuccess: () => {
      setApplied(true)
      toast.success("Application submitted successfully!")
      queryClient.invalidateQueries({ queryKey: ["myApplications"] })
    },
    onError: (error) => {
      const msg =
        error?.response?.data?.message || "Failed to submit application"
      toast.error(msg)
    },
  })

  // ── Track mutation (external jobs) ──
  const { mutate: handleTrack, isPending: isTracking } = useMutation({
    mutationFn: () => trackExternalJob(id),
    onSuccess: () => {
      setTracked(true)
      toast.success("Job added to your tracker")
    },
    onError: (error) => {
      const msg =
        error?.response?.data?.message || "Failed to track job"
      toast.error(msg)
    },
  })

  // ── Report mutation ──
  const { mutate: handleReport, isPending: isReporting } = useMutation({
    mutationFn: () => reportJob(id, reportReason),
    onSuccess: () => {
      setShowReportModal(false)
      setReportReason("")
      toast.success("Report submitted. Our team will review it.")
    },
    onError: (error) => {
      const msg =
        error?.response?.data?.message || "Failed to submit report"
      toast.error(msg)
    },
  })

  const handleSubmitApplication = (e) => {
    e.preventDefault()
    if (!isAuthenticated) {
      navigate("/auth/login")
      return
    }

    const formData = new FormData()
    formData.append("jobId", id)
    if (coverLetter) formData.append("coverLetter", coverLetter)
    if (resumeFile) formData.append("resume", resumeFile)

    handleApply(formData)
  }

  // ── Loading ──
  if (isLoading) {
    return (
      <div
        style={{
          minHeight: "60vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#9ca3af",
        }}
      >
        <IconLoader2
          size={32}
          style={{ animation: "spin 1s linear infinite" }}
        />
        <style>{`@keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`}</style>
      </div>
    )
  }

  // ── Error ──
  if (isError || !job) {
    return (
      <div
        style={{
          minHeight: "60vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          color: "#6b7280",
          gap: "12px",
        }}
      >
        <p style={{ fontSize: "16px", fontWeight: 500, color: "#111827" }}>
          Job not found
        </p>
        <p style={{ fontSize: "14px" }}>
          This job may have been removed or expired.
        </p>
        <Link
          to="/jobs"
          style={{
            fontSize: "14px",
            color: "#111827",
            textDecoration: "none",
            border: "1px solid #d1d5db",
            padding: "8px 16px",
            borderRadius: "8px",
          }}
        >
          Browse all jobs
        </Link>
      </div>
    )
  }

  const isExternal = job.source === "aggregated"
  const isPortal = job.source === "portal"

  return (
    <div style={{ minHeight: "100vh", background: "#f9fafb" }}>

      {/* Breadcrumb */}
      <div
        style={{
          background: "white",
          borderBottom: "1px solid #e5e7eb",
          padding: "10px 24px",
        }}
      >
        <div
          style={{
            maxWidth: "960px",
            margin: "0 auto",
            display: "flex",
            alignItems: "center",
            gap: "4px",
            fontSize: "13px",
            color: "#6b7280",
          }}
        >
          <Link
            to="/jobs"
            style={{ color: "#6b7280", textDecoration: "none" }}
          >
            Jobs
          </Link>
          <IconChevronRight size={14} />
          <span style={{ color: "#111827" }}>{job.title}</span>
        </div>
      </div>

      {/* Main layout */}
      <div
        style={{
          maxWidth: "960px",
          margin: "0 auto",
          padding: "24px",
          display: "grid",
          gridTemplateColumns: "1fr 300px",
          gap: "20px",
          alignItems: "start",
        }}
      >

        {/* ── LEFT — Job content ── */}
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

          {/* Job header */}
          <div
            style={{
              background: "white",
              border: "1px solid #e5e7eb",
              borderRadius: "12px",
              padding: "20px",
            }}
          >
            {/* Title row */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                marginBottom: "10px",
              }}
            >
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    flexWrap: "wrap",
                    marginBottom: "6px",
                  }}
                >
                  <h1
                    style={{
                      fontSize: "22px",
                      fontWeight: 700,
                      color: "#111827",
                      margin: 0,
                    }}
                  >
                    {job.title}
                  </h1>
                  <span
                    style={{
                      fontSize: "12px",
                      padding: "3px 10px",
                      borderRadius: "99px",
                      background:
                        isPortal ? "#dcfce7" : "#dbeafe",
                      color: isPortal ? "#15803d" : "#1d4ed8",
                      fontWeight: 500,
                    }}
                  >
                    {isPortal ? "Portal Job" : "External Job"}
                  </span>
                </div>

                {/* Meta row */}
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "14px",
                    color: "#6b7280",
                    fontSize: "13px",
                  }}
                >
                  <span style={{ fontWeight: 500, color: "#374151" }}>
                    {job.company}
                  </span>
                  <span
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "4px",
                    }}
                  >
                    <IconMapPin size={13} />
                    {job.location}
                  </span>
                  <span
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "4px",
                      textTransform: "capitalize",
                    }}
                  >
                    <IconBriefcase size={13} />
                    {job.jobType}
                  </span>
                  {(job.salaryRange?.min > 0 ||
                    job.salaryRange?.max > 0) && (
                    <span
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "4px",
                      }}
                    >
                      {/* <IconCurrencyRupee size={13} /> */}
                      {formatSalary(
                        job.salaryRange?.min,
                        job.salaryRange?.max
                      )}
                    </span>
                  )}
                </div>
              </div>

              {/* Bookmark */}
              <button
                onClick={() => {
                  if (!isAuthenticated) {
                    navigate("/auth/login")
                    return
                  }
                  toggleSave()
                }}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: saved ? "#111827" : "#9ca3af",
                  padding: "4px",
                  flexShrink: 0,
                }}
              >
                {saved ? (
                  <IconBookmarkFilled size={22} />
                ) : (
                  <IconBookmark size={22} />
                )}
              </button>
            </div>

            {/* Skills */}
            {job.skillsRequired?.length > 0 && (
              <div
                style={{
                  display: "flex",
                  gap: "6px",
                  flexWrap: "wrap",
                  marginBottom: "12px",
                }}
              >
                {job.skillsRequired.map((skill) => (
                  <span
                    key={skill}
                    style={{
                      fontSize: "12px",
                      padding: "4px 10px",
                      borderRadius: "99px",
                      border: "1px solid #e5e7eb",
                      color: "#374151",
                      background: "#f9fafb",
                    }}
                  >
                    {skill}
                  </span>
                ))}
              </div>
            )}

            {/* Stats */}
            <div
              style={{
                display: "flex",
                gap: "16px",
                color: "#9ca3af",
                fontSize: "12px",
              }}
            >
              {isPortal && (
                <span
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "4px",
                  }}
                >
                  <IconUsers size={13} />
                  {job.applicationsCount} applications
                  {job.maxApplications &&
                    ` / ${job.maxApplications} max`}
                </span>
              )}
              <span
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "4px",
                }}
              >
                <IconClock size={13} />
                {timeAgo(job.createdAt)}
              </span>
              <span>{daysLeft(job.expiresAt)}</span>
            </div>
          </div>

          {/* Description */}
          <div
            style={{
              background: "white",
              border: "1px solid #e5e7eb",
              borderRadius: "12px",
              padding: "20px",
            }}
          >
            <h2
              style={{
                fontSize: "15px",
                fontWeight: 600,
                color: "#111827",
                marginBottom: "14px",
              }}
            >
              Job description
            </h2>
            <div
              style={{
                fontSize: "14px",
                color: "#374151",
                lineHeight: "1.8",
                whiteSpace: "pre-wrap",
              }}
            >
              {job.description}
            </div>
          </div>

          {/* Job overview details */}
          <div
            style={{
              background: "white",
              border: "1px solid #e5e7eb",
              borderRadius: "12px",
              padding: "20px",
            }}
          >
            <h2
              style={{
                fontSize: "15px",
                fontWeight: 600,
                color: "#111827",
                marginBottom: "14px",
              }}
            >
              Job overview
            </h2>
            {[
              { label: "Company", value: job.company },
              { label: "Location", value: job.location },
              {
                label: "Job type",
                value:
                  job.jobType?.charAt(0).toUpperCase() +
                  job.jobType?.slice(1),
              },
              {
                label: "Experience",
                value: job.experienceRequired || "Not specified",
              },
              {
                label: "Salary",
                value:
                  job.salaryRange?.min > 0 || job.salaryRange?.max > 0
                    ? formatSalary(
                        job.salaryRange?.min,
                        job.salaryRange?.max
                      )
                    : "Not disclosed",
              },
              ...(isPortal
                ? [
                    {
                      label: "Applications",
                      value: job.maxApplications
                        ? `${job.applicationsCount} / ${job.maxApplications}`
                        : `${job.applicationsCount}`,
                    },
                  ]
                : []),
            ].map(({ label, value }) => (
              <div
                key={label}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: "13px",
                  padding: "8px 0",
                  borderBottom: "1px solid #f9fafb",
                }}
              >
                <span style={{ color: "#6b7280" }}>{label}</span>
                <span
                  style={{ color: "#111827", fontWeight: 500 }}
                >
                  {value}
                </span>
              </div>
            ))}
          </div>

          {/* Report link */}
          <div style={{ textAlign: "right" }}>
            <button
              onClick={() => setShowReportModal(true)}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                fontSize: "12px",
                color: "#9ca3af",
                display: "inline-flex",
                alignItems: "center",
                gap: "4px",
              }}
            >
              <IconFlag size={13} />
              Report this job
            </button>
          </div>
        </div>

        {/* ── RIGHT — Apply sidebar ── */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "14px",
            position: "sticky",
            top: "76px",
          }}
        >

          {/* ── Portal job apply form ── */}
          {isPortal && (
            <div
              style={{
                background: "white",
                border: "1px solid #e5e7eb",
                borderRadius: "12px",
                padding: "18px",
              }}
            >
              <h3
                style={{
                  fontSize: "14px",
                  fontWeight: 600,
                  color: "#111827",
                  marginBottom: "14px",
                }}
              >
                Apply for this job
              </h3>

              {/* Already applied */}
              {applied ? (
                <div
                  style={{
                    textAlign: "center",
                    padding: "16px 0",
                  }}
                >
                  <div
                    style={{
                      width: "44px",
                      height: "44px",
                      borderRadius: "50%",
                      background: "#dcfce7",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      margin: "0 auto 10px",
                    }}
                  >
                    <IconCheck size={22} style={{ color: "#16a34a" }} />
                  </div>
                  <p
                    style={{
                      fontSize: "14px",
                      fontWeight: 500,
                      color: "#111827",
                      marginBottom: "4px",
                    }}
                  >
                    Application submitted
                  </p>
                  <p style={{ fontSize: "12px", color: "#6b7280" }}>
                    Track it in your dashboard
                  </p>
                  <Link
                    to="/applications"
                    style={{
                      display: "block",
                      marginTop: "12px",
                      fontSize: "13px",
                      color: "#111827",
                      textDecoration: "none",
                      border: "1px solid #d1d5db",
                      padding: "8px",
                      borderRadius: "8px",
                      textAlign: "center",
                    }}
                  >
                    View my applications
                  </Link>
                </div>
              ) : (
                <form onSubmit={handleSubmitApplication}>

                  {/* Resume section */}
                  <div style={{ marginBottom: "12px" }}>
                    <label
                      style={{
                        display: "block",
                        fontSize: "12px",
                        fontWeight: 500,
                        color: "#6b7280",
                        textTransform: "uppercase",
                        letterSpacing: "0.05em",
                        marginBottom: "6px",
                      }}
                    >
                      Resume
                    </label>

                    {/* Profile default resume */}
                    {user?.profile?.resume?.url && !resumeFile && (
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          background: "#f9fafb",
                          border: "1px solid #e5e7eb",
                          borderRadius: "8px",
                          padding: "10px 12px",
                          marginBottom: "6px",
                        }}
                      >
                        <div>
                          <p
                            style={{
                              fontSize: "12px",
                              fontWeight: 500,
                              color: "#111827",
                            }}
                          >
                            Profile resume
                          </p>
                          <p
                            style={{
                              fontSize: "11px",
                              color: "#9ca3af",
                            }}
                          >
                            Default
                          </p>
                        </div>
                        <IconCheck
                          size={16}
                          style={{ color: "#16a34a" }}
                        />
                      </div>
                    )}

                    {/* Override resume */}
                    {resumeFile ? (
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          background: "#f9fafb",
                          border: "1px solid #d1d5db",
                          borderRadius: "8px",
                          padding: "10px 12px",
                        }}
                      >
                        <span
                          style={{
                            fontSize: "12px",
                            color: "#374151",
                          }}
                        >
                          {resumeFile.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => setResumeFile(null)}
                          style={{
                            background: "none",
                            border: "none",
                            cursor: "pointer",
                            color: "#9ca3af",
                            display: "flex",
                          }}
                        >
                          <IconX size={14} />
                        </button>
                      </div>
                    ) : (
                      <label
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: "6px",
                          border: "1px dashed #d1d5db",
                          borderRadius: "8px",
                          padding: "10px",
                          cursor: "pointer",
                          fontSize: "12px",
                          color: "#6b7280",
                        }}
                      >
                        <IconUpload size={14} />
                        Upload different resume
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx"
                          onChange={(e) =>
                            setResumeFile(e.target.files[0] || null)
                          }
                          style={{ display: "none" }}
                        />
                      </label>
                    )}

                    {/* No resume warning */}
                    {!user?.profile?.resume?.url && !resumeFile && (
                      <div
                        style={{
                          display: "flex",
                          gap: "6px",
                          background: "#fef9c3",
                          border: "1px solid #fde047",
                          borderRadius: "8px",
                          padding: "8px 10px",
                          fontSize: "12px",
                          color: "#854d0e",
                          marginTop: "6px",
                        }}
                      >
                        <IconAlertCircle size={14} style={{ flexShrink: 0, marginTop: "1px" }} />
                        No default resume. Upload one or{" "}
                        <Link
                          to="/profile"
                          style={{ color: "#854d0e", fontWeight: 500 }}
                        >
                          add to profile
                        </Link>
                      </div>
                    )}
                  </div>

                  {/* Cover letter */}
                  <div style={{ marginBottom: "14px" }}>
                    <label
                      style={{
                        display: "block",
                        fontSize: "12px",
                        fontWeight: 500,
                        color: "#6b7280",
                        textTransform: "uppercase",
                        letterSpacing: "0.05em",
                        marginBottom: "6px",
                      }}
                    >
                      Cover letter{" "}
                      <span
                        style={{
                          fontWeight: 400,
                          textTransform: "none",
                          letterSpacing: 0,
                        }}
                      >
                        (optional)
                      </span>
                    </label>
                    <textarea
                      value={coverLetter}
                      onChange={(e) => setCoverLetter(e.target.value)}
                      placeholder="Why are you a great fit for this role..."
                      rows={3}
                      style={{
                        width: "100%",
                        border: "1px solid #d1d5db",
                        borderRadius: "8px",
                        padding: "10px 12px",
                        fontSize: "13px",
                        color: "#374151",
                        outline: "none",
                        resize: "vertical",
                        boxSizing: "border-box",
                        fontFamily: "inherit",
                        lineHeight: "1.5",
                      }}
                      onFocus={(e) =>
                        (e.target.style.borderColor = "#6b7280")
                      }
                      onBlur={(e) =>
                        (e.target.style.borderColor = "#d1d5db")
                      }
                    />
                  </div>

                  {/* Submit */}
                  <button
                    type="submit"
                    disabled={isApplying}
                    style={{
                      width: "100%",
                      background: isApplying ? "#4b5563" : "#111827",
                      color: "white",
                      padding: "11px",
                      borderRadius: "8px",
                      fontSize: "14px",
                      fontWeight: 500,
                      border: "none",
                      cursor: isApplying ? "not-allowed" : "pointer",
                    }}
                  >
                    {isApplying
                      ? "Submitting..."
                      : isAuthenticated
                      ? "Submit application"
                      : "Login to apply"}
                  </button>

                  {!isAuthenticated && (
                    <p
                      style={{
                        textAlign: "center",
                        fontSize: "11px",
                        color: "#9ca3af",
                        marginTop: "8px",
                      }}
                    >
                      You'll be redirected to login
                    </p>
                  )}
                </form>
              )}
            </div>
          )}

          {/* ── External job apply ── */}
          {isExternal && (
            <div
              style={{
                background: "white",
                border: "1px solid #e5e7eb",
                borderRadius: "12px",
                padding: "18px",
              }}
            >
              <h3
                style={{
                  fontSize: "14px",
                  fontWeight: 600,
                  color: "#111827",
                  marginBottom: "6px",
                }}
              >
                Apply for this job
              </h3>
              <p
                style={{
                  fontSize: "12px",
                  color: "#6b7280",
                  marginBottom: "14px",
                  lineHeight: "1.5",
                }}
              >
                This is an external job. Clicking below will take you to the
                company's website to apply.
              </p>

              {/* Apply on site */}
              <a
                href={job.applyUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "6px",
                  width: "100%",
                  background: "#111827",
                  color: "white",
                  padding: "11px",
                  borderRadius: "8px",
                  fontSize: "14px",
                  fontWeight: 500,
                  textDecoration: "none",
                  boxSizing: "border-box",
                  marginBottom: "10px",
                }}
              >
                <IconExternalLink size={16} />
                Apply on company site
              </a>

              {/* Track this application */}
              {!tracked ? (
                <button
                  onClick={() => {
                    if (!isAuthenticated) {
                      navigate("/auth/login")
                      return
                    }
                    handleTrack()
                  }}
                  disabled={isTracking}
                  style={{
                    width: "100%",
                    background: "white",
                    color: "#374151",
                    padding: "10px",
                    borderRadius: "8px",
                    fontSize: "13px",
                    border: "1px solid #d1d5db",
                    cursor: "pointer",
                  }}
                >
                  {isTracking
                    ? "Adding..."
                    : "Track this application"}
                </button>
              ) : (
                <div
                  style={{
                    textAlign: "center",
                    fontSize: "12px",
                    color: "#16a34a",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "4px",
                  }}
                >
                  <IconCheck size={14} />
                  Added to tracker
                </div>
              )}

              <p
                style={{
                  fontSize: "11px",
                  color: "#9ca3af",
                  marginTop: "10px",
                  textAlign: "center",
                  lineHeight: "1.5",
                }}
              >
                Tracking lets you update the status manually from your
                dashboard.
              </p>
            </div>
          )}

          {/* Similar jobs */}
          {similarJobs.length > 0 && (
            <div
              style={{
                background: "white",
                border: "1px solid #e5e7eb",
                borderRadius: "12px",
                padding: "18px",
              }}
            >
              <h3
                style={{
                  fontSize: "14px",
                  fontWeight: 600,
                  color: "#111827",
                  marginBottom: "14px",
                }}
              >
                Similar jobs
              </h3>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                }}
              >
                {similarJobs.map((j) => (
                  <div
                    key={j._id}
                    onClick={() => navigate(`/jobs/${j._id}`)}
                    style={{ cursor: "pointer" }}
                  >
                    <p
                      style={{
                        fontSize: "13px",
                        fontWeight: 500,
                        color: "#111827",
                        marginBottom: "2px",
                      }}
                    >
                      {j.title}
                    </p>
                    <p
                      style={{
                        fontSize: "12px",
                        color: "#6b7280",
                        marginBottom: "2px",
                      }}
                    >
                      {j.company} · {j.location}
                    </p>
                    <p
                      style={{
                        fontSize: "11px",
                        color: "#9ca3af",
                      }}
                    >
                      {formatSalary(
                        j.salaryRange?.min,
                        j.salaryRange?.max
                      )}
                    </p>
                    <div
                      style={{
                        height: "1px",
                        background: "#f3f4f6",
                        marginTop: "12px",
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Report modal ── */}
      {showReportModal && (
        <>
          <div
            onClick={() => setShowReportModal(false)}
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
                marginBottom: "6px",
              }}
            >
              Report this job
            </h3>
            <p
              style={{
                fontSize: "13px",
                color: "#6b7280",
                marginBottom: "16px",
              }}
            >
              Tell us why this job looks suspicious or inappropriate.
            </p>
            <textarea
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              placeholder="Describe the issue..."
              rows={4}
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
                onClick={() => setShowReportModal(false)}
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
                  if (!reportReason.trim()) {
                    toast.error("Please describe the issue")
                    return
                  }
                  handleReport()
                }}
                disabled={isReporting}
                style={{
                  flex: 2,
                  padding: "10px",
                  borderRadius: "8px",
                  border: "none",
                  background: "#111827",
                  color: "white",
                  fontSize: "13px",
                  fontWeight: 500,
                  cursor: isReporting ? "not-allowed" : "pointer",
                }}
              >
                {isReporting ? "Submitting..." : "Submit report"}
              </button>
            </div>
          </div>
        </>
      )}

      <style>{`@keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`}</style>
    </div>
  )
}

export default JobDetail