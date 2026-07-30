import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useMutation } from "@tanstack/react-query"
import {
  IconSparkles,
  IconWand,
  IconLoader2,
  IconX,
  IconPlus,
  IconAlertCircle,
  IconCheck,
} from "@tabler/icons-react"
import {
  postJob,
  generateDescription,
  improveDescription,
} from "../../services/job.service"
import Sidebar from "../../components/layout/Sidebar"
import useAuth from "../../hooks/useAuth"
import toast from "react-hot-toast"
import { useQueryClient } from "@tanstack/react-query";

// ── Shared styles ──
const inputStyle = {
  width: "100%",
  border: "1px solid #d1d5db",
  borderRadius: "8px",
  padding: "9px 12px",
  fontSize: "13px",
  color: "#111827",
  outline: "none",
  boxSizing: "border-box",
  background: "white",
  fontFamily: "inherit",
}

const labelStyle = {
  display: "block",
  fontSize: "12px",
  fontWeight: 500,
  color: "#374151",
  marginBottom: "5px",
}

const JOB_TYPES = ["remote", "hybrid", "onsite"]

const PostJob = () => {
  const navigate = useNavigate()
  const { user } = useAuth()
const queryClient = useQueryClient()
  // ── Form state ──
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [location, setLocation] = useState("")
  const [jobType, setJobType] = useState("remote")
  const [experienceRequired, setExperienceRequired] = useState("")
  const [salaryMin, setSalaryMin] = useState("")
  const [salaryMax, setSalaryMax] = useState("")
  const [maxApplications, setMaxApplications] = useState("")
  const [expiresAt, setExpiresAt] = useState("")
  const [skills, setSkills] = useState([])
  const [newSkill, setNewSkill] = useState("")
  const [errorMsg, setErrorMsg] = useState("")

  // ── AI state ──
  const [isGenerating, setIsGenerating] = useState(false)
  const [isImproving, setIsImproving] = useState(false)

  // ── Add skill ──
  const handleAddSkill = (e) => {
    if (e.key === "Enter" && newSkill.trim()) {
      e.preventDefault()
      const skill = newSkill.trim()
      if (!skills.includes(skill)) {
        setSkills([...skills, skill])
      }
      setNewSkill("")
    }
  }

  const handleRemoveSkill = (skill) => {
    setSkills(skills.filter((s) => s !== skill))
  }

  // ── Generate description with AI ──
  const handleGenerate = async () => {
    if (!title) {
      toast.error("Enter a job title first")
      return
    }
    if (skills.length === 0) {
      toast.error("Add at least one skill first")
      return
    }
    if (!jobType) {
      toast.error("Select a job type first")
      return
    }

    setIsGenerating(true)
    try {
      const response = await generateDescription({
        title,
        skills,
        jobType,
        experienceRequired,
        location,
      })
      setDescription(response.data.description)
      toast.success("Description generated!")
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
          "AI is unavailable. Write description manually."
      )
    } finally {
      setIsGenerating(false)
    }
  }

  // ── Improve description with AI ──
  const handleImprove = async () => {
    if (!description || description.trim().length < 20) {
      toast.error("Write at least a few lines first")
      return
    }

    setIsImproving(true)
    try {
      const response = await improveDescription({ description, title })
      setDescription(response.data.description)
      toast.success("Description improved!")
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
          "AI is unavailable. Try again later."
      )
    } finally {
      setIsImproving(false)
    }
  }

  // ── Post job mutation ──
  const { mutate: handlePostJob, isPending } = useMutation({
    mutationFn: postJob,
    onSuccess: (response) => {
      const { job, jobStatus } = response.data
      const isLive = job?.status === "active" || jobStatus === "active"
      
queryClient.invalidateQueries({
    queryKey: ["myJobs"],
  });
  queryClient.invalidateQueries({
    queryKey: ["recruiterDashboard"],
  });
      toast.success(
        isLive
          ? "Job posted and is now live!"
          : "Job submitted for review"
      )
      navigate("/recruiter/jobs")
    },
    onError: (error) => {
      const msg =
        error?.response?.data?.message ||
        "Failed to post job. Try again."
      setErrorMsg(msg)
    },
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    setErrorMsg("")

    if (!title.trim()) {
      setErrorMsg("Job title is required.")
      return
    }
    if (!description.trim()) {
      setErrorMsg("Job description is required.")
      return
    }
    if (skills.length === 0) {
      setErrorMsg("At least one skill is required.")
      return
    }
    if (!location.trim()) {
      setErrorMsg("Location is required.")
      return
    }
    if (!jobType) {
      setErrorMsg("Job type is required.")
      return
    }

    handlePostJob({
      title: title.trim(),
      description: description.trim(),
      skillsRequired: skills,
      location: location.trim(),
      jobType,
      experienceRequired: experienceRequired.trim(),
      salaryRange: {
        min: Number(salaryMin) || 0,
        max: Number(salaryMax) || 0,
      },
      maxApplications: maxApplications
        ? Number(maxApplications)
        : null,
      expiresAt: expiresAt || null,
    })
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
              Post a new job
            </h1>
            <p style={{ fontSize: "14px", color: "#6b7280" }}>
              Fill in the details below. Use AI to generate or
              improve your description.
            </p>
          </div>

          {/* Trust score info */}
          <div
            style={{
              display: "flex",
              gap: "8px",
              background: "#eff6ff",
              border: "1px solid #bfdbfe",
              borderRadius: "8px",
              padding: "10px 14px",
              marginBottom: "20px",
              fontSize: "13px",
              color: "#1d4ed8",
              alignItems: "flex-start",
            }}
          >
            <IconAlertCircle
              size={16}
              style={{ flexShrink: 0, marginTop: "1px" }}
            />
            <span>
              Your trust score determines if this job goes live
              immediately or gets reviewed first. Maintain a good
              track record to keep a high trust score.
            </span>
          </div>

          {/* Error */}
          {errorMsg && (
            <div
              style={{
                display: "flex",
                gap: "8px",
                background: "#fef2f2",
                border: "1px solid #fecaca",
                borderRadius: "8px",
                padding: "10px 14px",
                marginBottom: "16px",
                fontSize: "13px",
                color: "#dc2626",
                alignItems: "flex-start",
              }}
            >
              <IconAlertCircle
                size={16}
                style={{ flexShrink: 0, marginTop: "1px" }}
              />
              {errorMsg}
            </div>
          )}

          {/* Form card */}
          <div
            style={{
              background: "white",
              border: "1px solid #e5e7eb",
              borderRadius: "12px",
              padding: "24px",
            }}
          >
            <form
              onSubmit={handleSubmit}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "18px",
              }}
            >

              {/* Title + Job type */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "14px",
                }}
              >
                <div>
                  <label style={labelStyle}>
                    Job title <span style={{ color: "#ef4444" }}>*</span>
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Senior React Developer"
                    style={inputStyle}
                    onFocus={(e) =>
                      (e.target.style.borderColor = "#6b7280")
                    }
                    onBlur={(e) =>
                      (e.target.style.borderColor = "#d1d5db")
                    }
                  />
                </div>
                <div>
                  <label style={labelStyle}>
                    Job type <span style={{ color: "#ef4444" }}>*</span>
                  </label>
                  <div
                    style={{
                      display: "flex",
                      gap: "8px",
                    }}
                  >
                    {JOB_TYPES.map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setJobType(type)}
                        style={{
                          flex: 1,
                          padding: "9px 0",
                          fontSize: "12px",
                          borderRadius: "8px",
                          border: `1px solid ${
                            jobType === type ? "#111827" : "#e5e7eb"
                          }`,
                          background:
                            jobType === type ? "#111827" : "white",
                          color:
                            jobType === type ? "white" : "#6b7280",
                          cursor: "pointer",
                          textTransform: "capitalize",
                          transition: "all 0.15s",
                        }}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Location + Experience */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "14px",
                }}
              >
                <div>
                  <label style={labelStyle}>
                    Location <span style={{ color: "#ef4444" }}>*</span>
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. Bangalore, India"
                    style={inputStyle}
                    onFocus={(e) =>
                      (e.target.style.borderColor = "#6b7280")
                    }
                    onBlur={(e) =>
                      (e.target.style.borderColor = "#d1d5db")
                    }
                  />
                </div>
                <div>
                  <label style={labelStyle}>
                    Experience required
                  </label>
                  <input
                    type="text"
                    value={experienceRequired}
                    onChange={(e) =>
                      setExperienceRequired(e.target.value)
                    }
                    placeholder="e.g. 2-4 years"
                    style={inputStyle}
                    onFocus={(e) =>
                      (e.target.style.borderColor = "#6b7280")
                    }
                    onBlur={(e) =>
                      (e.target.style.borderColor = "#d1d5db")
                    }
                  />
                </div>
              </div>

              {/* Skills */}
              <div>
                <label style={labelStyle}>
                  Skills required{" "}
                  <span style={{ color: "#ef4444" }}>*</span>
                </label>
                <div
                  style={{
                    display: "flex",
                    gap: "6px",
                    flexWrap: "wrap",
                    marginBottom: "8px",
                  }}
                >
                  {skills.map((skill) => (
                    <span
                      key={skill}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "4px",
                        fontSize: "12px",
                        padding: "4px 10px",
                        borderRadius: "99px",
                        background: "#f3f4f6",
                        border: "1px solid #e5e7eb",
                        color: "#374151",
                      }}
                    >
                      {skill}
                      <IconX
                        size={12}
                        style={{ cursor: "pointer" }}
                        onClick={() => handleRemoveSkill(skill)}
                      />
                    </span>
                  ))}
                </div>
                <div style={{ position: "relative" }}>
                  <IconPlus
                    size={14}
                    style={{
                      position: "absolute",
                      left: "10px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      color: "#9ca3af",
                    }}
                  />
                  <input
                    type="text"
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    onKeyDown={handleAddSkill}
                    placeholder="Type a skill and press Enter"
                    style={{ ...inputStyle, paddingLeft: "30px" }}
                    onFocus={(e) =>
                      (e.target.style.borderColor = "#6b7280")
                    }
                    onBlur={(e) =>
                      (e.target.style.borderColor = "#d1d5db")
                    }
                  />
                </div>
                <p
                  style={{
                    fontSize: "11px",
                    color: "#9ca3af",
                    marginTop: "4px",
                  }}
                >
                  Press Enter to add each skill
                </p>
              </div>

              {/* Salary range */}
              <div>
                <label style={labelStyle}>
                  Salary range (₹ per year)
                </label>
                <div
                  style={{
                    display: "flex",
                    gap: "10px",
                    alignItems: "center",
                  }}
                >
                  <input
                    type="number"
                    value={salaryMin}
                    onChange={(e) => setSalaryMin(e.target.value)}
                    placeholder="Min e.g. 800000"
                    style={inputStyle}
                    onFocus={(e) =>
                      (e.target.style.borderColor = "#6b7280")
                    }
                    onBlur={(e) =>
                      (e.target.style.borderColor = "#d1d5db")
                    }
                  />
                  <span style={{ color: "#9ca3af", flexShrink: 0 }}>
                    —
                  </span>
                  <input
                    type="number"
                    value={salaryMax}
                    onChange={(e) => setSalaryMax(e.target.value)}
                    placeholder="Max e.g. 1500000"
                    style={inputStyle}
                    onFocus={(e) =>
                      (e.target.style.borderColor = "#6b7280")
                    }
                    onBlur={(e) =>
                      (e.target.style.borderColor = "#d1d5db")
                    }
                  />
                </div>
              </div>

              {/* Max applications + Expiry */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "14px",
                }}
              >
                <div>
                  <label style={labelStyle}>
                    Max applications{" "}
                    <span style={{ color: "#9ca3af", fontWeight: 400 }}>
                      (optional)
                    </span>
                  </label>
                  <input
                    type="number"
                    value={maxApplications}
                    onChange={(e) =>
                      setMaxApplications(e.target.value)
                    }
                    placeholder="Leave blank for unlimited"
                    style={inputStyle}
                    onFocus={(e) =>
                      (e.target.style.borderColor = "#6b7280")
                    }
                    onBlur={(e) =>
                      (e.target.style.borderColor = "#d1d5db")
                    }
                  />
                </div>
                <div>
                  <label style={labelStyle}>
                    Expiry date{" "}
                    <span style={{ color: "#9ca3af", fontWeight: 400 }}>
                      (default: 30 days)
                    </span>
                  </label>
                  <input
                    type="date"
                    value={expiresAt}
                    onChange={(e) => setExpiresAt(e.target.value)}
                    min={new Date().toISOString().split("T")[0]}
                    style={inputStyle}
                    onFocus={(e) =>
                      (e.target.style.borderColor = "#6b7280")
                    }
                    onBlur={(e) =>
                      (e.target.style.borderColor = "#d1d5db")
                    }
                  />
                </div>
              </div>

              {/* Description with AI buttons */}
              <div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "6px",
                  }}
                >
                  <label style={{ ...labelStyle, marginBottom: 0 }}>
                    Job description{" "}
                    <span style={{ color: "#ef4444" }}>*</span>
                  </label>

                  {/* AI buttons */}
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button
                      type="button"
                      onClick={handleGenerate}
                      disabled={isGenerating}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "5px",
                        fontSize: "12px",
                        padding: "5px 12px",
                        borderRadius: "6px",
                        border: "1px solid #bfdbfe",
                        background: isGenerating
                          ? "#f3f4f6"
                          : "#eff6ff",
                        color: isGenerating ? "#9ca3af" : "#1d4ed8",
                        cursor: isGenerating
                          ? "not-allowed"
                          : "pointer",
                        transition: "all 0.15s",
                      }}
                    >
                      {isGenerating ? (
                        <IconLoader2
                          size={12}
                          style={{
                            animation: "spin 1s linear infinite",
                          }}
                        />
                      ) : (
                        <IconSparkles size={12} />
                      )}
                      {isGenerating ? "Generating..." : "Generate with AI"}
                    </button>

                    <button
                      type="button"
                      onClick={handleImprove}
                      disabled={isImproving}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "5px",
                        fontSize: "12px",
                        padding: "5px 12px",
                        borderRadius: "6px",
                        border: "1px solid #d8b4fe",
                        background: isImproving
                          ? "#f3f4f6"
                          : "#faf5ff",
                        color: isImproving ? "#9ca3af" : "#7c3aed",
                        cursor: isImproving
                          ? "not-allowed"
                          : "pointer",
                        transition: "all 0.15s",
                      }}
                    >
                      {isImproving ? (
                        <IconLoader2
                          size={12}
                          style={{
                            animation: "spin 1s linear infinite",
                          }}
                        />
                      ) : (
                        <IconWand size={12} />
                      )}
                      {isImproving ? "Improving..." : "Improve with AI"}
                    </button>
                  </div>
                </div>

                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Write a job description or use AI to generate one. Describe the role, responsibilities, requirements, and what you offer..."
                  rows={10}
                  style={{
                    ...inputStyle,
                    resize: "vertical",
                    lineHeight: "1.6",
                    minHeight: "200px",
                  }}
                  onFocus={(e) =>
                    (e.target.style.borderColor = "#6b7280")
                  }
                  onBlur={(e) =>
                    (e.target.style.borderColor = "#d1d5db")
                  }
                />
                <p
                  style={{
                    fontSize: "11px",
                    color: "#9ca3af",
                    marginTop: "4px",
                  }}
                >
                  {description.length} characters
                </p>
              </div>

              {/* Submit buttons */}
              <div
                style={{
                  display: "flex",
                  gap: "10px",
                  justifyContent: "flex-end",
                  paddingTop: "4px",
                }}
              >
                <button
                  type="button"
                  onClick={() => navigate("/recruiter/jobs")}
                  style={{
                    padding: "10px 20px",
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
                  type="submit"
                  disabled={isPending}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    padding: "10px 24px",
                    borderRadius: "8px",
                    border: "none",
                    background: isPending ? "#4b5563" : "#111827",
                    color: "white",
                    fontSize: "13px",
                    fontWeight: 500,
                    cursor: isPending ? "not-allowed" : "pointer",
                  }}
                >
                  {isPending ? (
                    <IconLoader2
                      size={14}
                      style={{ animation: "spin 1s linear infinite" }}
                    />
                  ) : (
                    <IconCheck size={14} />
                  )}
                  {isPending ? "Posting..." : "Post job"}
                </button>
              </div>
            </form>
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

export default PostJob