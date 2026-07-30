import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import {
  IconSearch,
  IconMapPin,
  IconUserPlus,
  IconSparkles,
  IconSend,
  IconArrowRight,
  IconBriefcase,
  IconBuildingSkyscraper,
  IconUsers,
  IconTrendingUp,
} from "@tabler/icons-react"
import { getAllJobs } from "../../services/job.service"
import JobCard from "../../components/job/JobCard"

const Landing = () => {
  const navigate = useNavigate()
  const [search, setSearch] = useState("")
  const [location, setLocation] = useState("")

  // Fetch 4 latest active jobs for featured section
  const { data: jobsData } = useQuery({
    queryKey: ["featuredJobs"],
    queryFn: () => getAllJobs({ limit: 4, page: 1 }),
  })

  const featuredJobs = jobsData?.data?.jobs || []
  const totalJobs = jobsData?.data?.pagination?.total || 0

  const handleSearch = (e) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (search) params.set("search", search)
    if (location) params.set("location", location)
    navigate(`/jobs?${params.toString()}`)
  }

  const popularSkills = [
    "React", "Node.js", "Python",
    "Machine Learning", "DevOps", "Flutter",
  ]

  const stats = [
    { icon: <IconBriefcase size={20} />, number: `${totalJobs}+`, label: "Active jobs" },
    { icon: <IconBuildingSkyscraper size={20} />, number: "850+", label: "Companies" },
    { icon: <IconUsers size={20} />, number: "12,000+", label: "Candidates" },
    { icon: <IconTrendingUp size={20} />, number: "94%", label: "Match rate" },
  ]

  const steps = [
    {
      icon: <IconUserPlus size={22} />,
      title: "Create profile",
      desc: "Add your skills and upload your resume in minutes",
    },
    {
      icon: <IconSparkles size={22} />,
      title: "Get matched",
      desc: "AI matches you with the most relevant job openings",
    },
    {
      icon: <IconSend size={22} />,
      title: "Apply easily",
      desc: "One-click apply to portal jobs and track everything",
    },
  ]

  return (
    <div style={{ minHeight: "100vh", background: "white" }}>

      {/* ── Hero section ── */}
      <div
        style={{
          background: "white",
          borderBottom: "1px solid #f3f4f6",
          padding: "64px 24px 48px",
          textAlign: "center",
        }}
      >
        {/* Label */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            background: "#f3f4f6",
            borderRadius: "99px",
            padding: "5px 14px",
            fontSize: "12px",
            color: "#6b7280",
            marginBottom: "20px",
          }}
        >
          <IconSparkles size={14} />
          AI-powered job matching
        </div>

        {/* Headline */}
        <h1
          style={{
            fontSize: "40px",
            fontWeight: 700,
            color: "#111827",
            lineHeight: 1.2,
            marginBottom: "14px",
            maxWidth: "560px",
            margin: "0 auto 14px",
          }}
        >
          Find your next role.
          <br />
          <span style={{ color: "#4b5563" }}>
            Get matched by skills.
          </span>
        </h1>

        <p
          style={{
            fontSize: "16px",
            color: "#6b7280",
            maxWidth: "420px",
            margin: "0 auto 32px",
            lineHeight: 1.6,
          }}
        >
          Browse thousands of jobs from top companies and get
          personalized recommendations based on your skills.
        </p>

        {/* Search bar */}
        <form
          onSubmit={handleSearch}
          style={{
            display: "flex",
            gap: "8px",
            maxWidth: "560px",
            margin: "0 auto 20px",
            flexWrap: "wrap",
          }}
        >
          {/* Search input */}
          <div
            style={{
              flex: 2,
              minWidth: "200px",
              position: "relative",
            }}
          >
            <IconSearch
              size={16}
              style={{
                position: "absolute",
                left: "12px",
                top: "50%",
                transform: "translateY(-50%)",
                color: "#9ca3af",
              }}
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Job title, skills, or company"
              style={{
                width: "100%",
                border: "1px solid #d1d5db",
                borderRadius: "10px",
                padding: "12px 12px 12px 38px",
                fontSize: "14px",
                color: "#111827",
                outline: "none",
                boxSizing: "border-box",
                background: "white",
                boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
              }}
              onFocus={(e) =>
                (e.target.style.borderColor = "#6b7280")
              }
              onBlur={(e) =>
                (e.target.style.borderColor = "#d1d5db")
              }
            />
          </div>

          {/* Location input */}
          <div
            style={{
              flex: 1,
              minWidth: "140px",
              position: "relative",
            }}
          >
            <IconMapPin
              size={16}
              style={{
                position: "absolute",
                left: "12px",
                top: "50%",
                transform: "translateY(-50%)",
                color: "#9ca3af",
              }}
            />
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Location"
              style={{
                width: "100%",
                border: "1px solid #d1d5db",
                borderRadius: "10px",
                padding: "12px 12px 12px 36px",
                fontSize: "14px",
                color: "#111827",
                outline: "none",
                boxSizing: "border-box",
                background: "white",
                boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
              }}
              onFocus={(e) =>
                (e.target.style.borderColor = "#6b7280")
              }
              onBlur={(e) =>
                (e.target.style.borderColor = "#d1d5db")
              }
            />
          </div>

          {/* Search button */}
          <button
            type="submit"
            style={{
              background: "#111827",
              color: "white",
              border: "none",
              borderRadius: "10px",
              padding: "12px 24px",
              fontSize: "14px",
              fontWeight: 500,
              cursor: "pointer",
              whiteSpace: "nowrap",
              boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
            }}
          >
            Search jobs
          </button>
        </form>

        {/* Popular skill tags */}
        <div
          style={{
            display: "flex",
            gap: "8px",
            justifyContent: "center",
            flexWrap: "wrap",
          }}
        >
          <span
            style={{
              fontSize: "13px",
              color: "#9ca3af",
              lineHeight: "28px",
            }}
          >
            Popular:
          </span>
          {popularSkills.map((skill) => (
            <button
              key={skill}
              onClick={() =>
                navigate(`/jobs?search=${encodeURIComponent(skill)}`)
              }
              style={{
                fontSize: "12px",
                padding: "4px 12px",
                borderRadius: "99px",
                border: "1px solid #e5e7eb",
                background: "white",
                color: "#374151",
                cursor: "pointer",
                transition: "all 0.15s",
              }}
              onMouseEnter={(e) => {
                e.target.style.background = "#f3f4f6"
                e.target.style.borderColor = "#d1d5db"
              }}
              onMouseLeave={(e) => {
                e.target.style.background = "white"
                e.target.style.borderColor = "#e5e7eb"
              }}
            >
              {skill}
            </button>
          ))}
        </div>
      </div>

      {/* ── Stats bar ── */}
      <div
        style={{
          background: "#f9fafb",
          borderBottom: "1px solid #f3f4f6",
          padding: "20px 24px",
        }}
      >
        <div
          style={{
            maxWidth: "800px",
            margin: "0 auto",
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: "8px",
          }}
        >
          {stats.map((stat) => (
            <div
              key={stat.label}
              style={{ textAlign: "center", padding: "8px" }}
            >
              <div
                style={{
                  color: "#9ca3af",
                  marginBottom: "4px",
                  display: "flex",
                  justifyContent: "center",
                }}
              >
                {stat.icon}
              </div>
              <div
                style={{
                  fontSize: "22px",
                  fontWeight: 700,
                  color: "#111827",
                  marginBottom: "2px",
                }}
              >
                {stat.number}
              </div>
              <div style={{ fontSize: "12px", color: "#9ca3af" }}>
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Featured jobs ── */}
      <div
        style={{
          padding: "40px 24px",
          maxWidth: "900px",
          margin: "0 auto",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            marginBottom: "20px",
          }}
        >
          <div>
            <p
              style={{
                fontSize: "11px",
                color: "#9ca3af",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                marginBottom: "4px",
              }}
            >
              Jobs
            </p>
            <h2
              style={{
                fontSize: "20px",
                fontWeight: 700,
                color: "#111827",
              }}
            >
              Featured this week
            </h2>
          </div>
          <Link
            to="/jobs"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "4px",
              fontSize: "13px",
              color: "#6b7280",
              textDecoration: "none",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.color = "#111827")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.color = "#6b7280")
            }
          >
            View all <IconArrowRight size={14} />
          </Link>
        </div>

        {/* 2-column grid of job cards */}
        {featuredJobs.length > 0 ? (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "12px",
            }}
          >
            {featuredJobs.map((job) => (
              <JobCard key={job._id} job={job} />
            ))}
          </div>
        ) : (
          <div
            style={{
              textAlign: "center",
              padding: "40px",
              color: "#9ca3af",
              fontSize: "14px",
            }}
          >
            No jobs available yet
          </div>
        )}
      </div>

      {/* ── How it works ── */}
      <div
        style={{
          background: "#f9fafb",
          borderTop: "1px solid #f3f4f6",
          borderBottom: "1px solid #f3f4f6",
          padding: "40px 24px",
        }}
      >
        <div
          style={{
            maxWidth: "700px",
            margin: "0 auto",
            textAlign: "center",
          }}
        >
          <p
            style={{
              fontSize: "11px",
              color: "#9ca3af",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              marginBottom: "6px",
            }}
          >
            Process
          </p>
          <h2
            style={{
              fontSize: "20px",
              fontWeight: 700,
              color: "#111827",
              marginBottom: "32px",
            }}
          >
            How it works
          </h2>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: "24px",
            }}
          >
            {steps.map((step, i) => (
              <div key={i} style={{ textAlign: "center" }}>
                <div
                  style={{
                    width: "44px",
                    height: "44px",
                    borderRadius: "50%",
                    background: "white",
                    border: "1px solid #e5e7eb",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    margin: "0 auto 14px",
                    color: "#374151",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
                  }}
                >
                  {step.icon}
                </div>
                <p
                  style={{
                    fontSize: "14px",
                    fontWeight: 600,
                    color: "#111827",
                    marginBottom: "6px",
                  }}
                >
                  {step.title}
                </p>
                <p
                  style={{
                    fontSize: "13px",
                    color: "#6b7280",
                    lineHeight: 1.6,
                  }}
                >
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Recruiter CTA ── */}
      <div
        style={{
          padding: "32px 24px",
          maxWidth: "900px",
          margin: "0 auto",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "20px",
          flexWrap: "wrap",
        }}
      >
        <div>
          <h3
            style={{
              fontSize: "16px",
              fontWeight: 600,
              color: "#111827",
              marginBottom: "4px",
            }}
          >
            Hiring? Post your jobs here
          </h3>
          <p style={{ fontSize: "13px", color: "#6b7280" }}>
            Reach thousands of verified candidates. AI-assisted job
            posting included.
          </p>
        </div>
        <Link
          to="/auth/recruiter/signup"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            border: "1px solid #d1d5db",
            borderRadius: "10px",
            padding: "10px 18px",
            fontSize: "14px",
            color: "#111827",
            textDecoration: "none",
            fontWeight: 500,
            whiteSpace: "nowrap",
            transition: "all 0.15s",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "#f9fafb"
            e.currentTarget.style.borderColor = "#9ca3af"
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "white"
            e.currentTarget.style.borderColor = "#d1d5db"
          }}
        >
          Post a job <IconArrowRight size={14} />
        </Link>
      </div>

      {/* ── Footer ── */}
      <div
        style={{
          borderTop: "1px solid #f3f4f6",
          padding: "20px 24px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            fontSize: "14px",
            fontWeight: 600,
            color: "#111827",
          }}
        >
          <IconBriefcase size={16} />
          JobPortal
        </div>

        <div
          style={{
            display: "flex",
            gap: "20px",
          }}
        >
          {["Privacy", "Terms", "Contact"].map((item) => (
            <span
              key={item}
              style={{
                fontSize: "13px",
                color: "#9ca3af",
                cursor: "pointer",
              }}
            >
              {item}
            </span>
          ))}
        </div>

        <p style={{ fontSize: "12px", color: "#9ca3af" }}>
          © 2025 JobPortal
        </p>
      </div>
    </div>
  )
}

export default Landing