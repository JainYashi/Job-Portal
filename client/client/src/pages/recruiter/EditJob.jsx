import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import {
  IconLoader2,
  IconCheck,
  IconAlertCircle,
  IconX,
  IconPlus,
} from "@tabler/icons-react"
import { getJobById, updateJob } from "../../services/job.service"
import Sidebar from "../../components/layout/Sidebar"
import toast from "react-hot-toast"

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

const EditJob = () => {
  const { id } = useParams()
  const navigate = useNavigate()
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

  // ── Fetch existing job ──
  const { data: jobData, isLoading: jobLoading } = useQuery({
    queryKey: ["job", id],
    queryFn: () => getJobById(id),
    enabled: !!id,
  })

  const job = jobData?.data?.job

  // ── Pre-fill form when job loads ──
  useEffect(() => {
    if (job) {
      setTitle(job.title || "")
      setDescription(job.description || "")
      setLocation(job.location || "")
      setJobType(job.jobType || "remote")
      setExperienceRequired(job.experienceRequired || "")
      setSalaryMin(job.salaryRange?.min || "")
      setSalaryMax(job.salaryRange?.max || "")
      setMaxApplications(job.maxApplications || "")
      setSkills(job.skillsRequired || [])
      if (job.expiresAt) {
        // Format date for input[type="date"]
        setExpiresAt(
          new Date(job.expiresAt).toISOString().split("T")[0]
        )
      }
    }
  }, [job])

  // ── Add/remove skill ──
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

  // ── Update mutation ──
  const { mutate: handleUpdate, isPending } = useMutation({
    mutationFn: (data) => updateJob(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myJobs"] })
      queryClient.invalidateQueries({ queryKey: ["job", id] })
      toast.success("Job updated successfully")
      navigate("/recruiter/jobs")
    },
    onError: (error) => {
      const msg =
        error?.response?.data?.message || "Failed to update job"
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

    handleUpdate({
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

  // ── Loading job ──
  if (jobLoading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <IconLoader2
          size={28}
          style={{
            color: "#9ca3af",
            animation: "spin 1s linear infinite",
          }}
        />
        <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
      </div>
    )
  }

  // ── Job not editable ──
  if (
    job &&
    !["paused", "draft"].includes(job.status)
  ) {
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
          }}
        >
          <Sidebar />
          <div
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexDirection: "column",
              gap: "12px",
              color: "#6b7280",
              padding: "60px 0",
            }}
          >
            <IconAlertCircle
              size={36}
              style={{ color: "#d1d5db" }}
            />
            <p
              style={{
                fontSize: "15px",
                fontWeight: 500,
                color: "#111827",
              }}
            >
              This job cannot be edited
            </p>
            <p style={{ fontSize: "13px" }}>
              Only paused or draft jobs can be edited.
              {job.status === "active" &&
                " Pause the job first to edit it."}
            </p>
            <button
              onClick={() => navigate("/recruiter/jobs")}
              style={{
                marginTop: "8px",
                fontSize: "13px",
                color: "#111827",
                background: "none",
                border: "1px solid #d1d5db",
                borderRadius: "8px",
                padding: "8px 16px",
                cursor: "pointer",
              }}
            >
              Back to my jobs
            </button>
          </div>
        </div>
      </div>
    )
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
              Edit job
            </h1>
            <p style={{ fontSize: "14px", color: "#6b7280" }}>
              Editing: {job?.title}
            </p>
          </div>

          {/* Warning — job needs to be re-reviewed */}
          <div
            style={{
              display: "flex",
              gap: "8px",
              background: "#fef9c3",
              border: "1px solid #fde047",
              borderRadius: "8px",
              padding: "10px 14px",
              marginBottom: "20px",
              fontSize: "13px",
              color: "#854d0e",
              alignItems: "flex-start",
            }}
          >
            <IconAlertCircle
              size={16}
              style={{ flexShrink: 0, marginTop: "1px" }}
            />
            <span>
              After saving, the job will remain paused. Resume it
              manually from My Jobs when ready.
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

          {/* Form */}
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
                    Job title{" "}
                    <span style={{ color: "#ef4444" }}>*</span>
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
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
                  <label style={labelStyle}>Job type</label>
                  <div style={{ display: "flex", gap: "8px" }}>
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
                            jobType === type
                              ? "#111827"
                              : "#e5e7eb"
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
                    Location{" "}
                    <span style={{ color: "#ef4444" }}>*</span>
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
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
              </div>

              {/* Salary */}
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
                    placeholder="Min"
                    style={inputStyle}
                    onFocus={(e) =>
                      (e.target.style.borderColor = "#6b7280")
                    }
                    onBlur={(e) =>
                      (e.target.style.borderColor = "#d1d5db")
                    }
                  />
                  <span
                    style={{ color: "#9ca3af", flexShrink: 0 }}
                  >
                    —
                  </span>
                  <input
                    type="number"
                    value={salaryMax}
                    onChange={(e) => setSalaryMax(e.target.value)}
                    placeholder="Max"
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
                    Max applications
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
                  <label style={labelStyle}>Expiry date</label>
                  <input
                    type="date"
                    value={expiresAt}
                    onChange={(e) => setExpiresAt(e.target.value)}
                    min={
                      new Date().toISOString().split("T")[0]
                    }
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

              {/* Description */}
              <div>
                <label style={labelStyle}>
                  Job description{" "}
                  <span style={{ color: "#ef4444" }}>*</span>
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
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
              </div>

              {/* Submit */}
              <div
                style={{
                  display: "flex",
                  gap: "10px",
                  justifyContent: "flex-end",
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
                      style={{
                        animation: "spin 1s linear infinite",
                      }}
                    />
                  ) : (
                    <IconCheck size={14} />
                  )}
                  {isPending ? "Saving..." : "Save changes"}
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

export default EditJob