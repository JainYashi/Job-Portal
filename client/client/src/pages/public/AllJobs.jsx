import { useState, useEffect } from "react"
import { useSearchParams } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import {
  IconSearch,
  IconMapPin,
  IconFilter,
  IconX,
  IconChevronLeft,
  IconChevronRight,
  IconLoader2,
} from "@tabler/icons-react"
import { getAllJobs } from "../../services/job.service"
import JobCard from "../../components/job/JobCard"
import useDebounce from "../../hooks/useDebounce"

// ── Filter checkbox component ──
const FilterCheckbox = ({ label, checked, onChange }) => (
  <label
    style={{
      display: "flex",
      alignItems: "center",
      gap: "8px",
      fontSize: "13px",
      color: "#374151",
      cursor: "pointer",
      marginBottom: "8px",
    }}
  >
    <div
      style={{
        width: "16px",
        height: "16px",
        borderRadius: "4px",
        border: `1.5px solid ${checked ? "#111827" : "#d1d5db"}`,
        background: checked ? "#111827" : "white",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        transition: "all 0.15s",
      }}
      onClick={onChange}
    >
      {checked && (
        <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
          <path
            d="M1 4L3.5 6.5L9 1"
            stroke="white"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </div>
    {label}
  </label>
)

const SKILLS_OPTIONS = [
  "React", "Node.js", "Python", "JavaScript",
  "TypeScript", "Java", "MongoDB", "AWS",
  "Docker", "Machine Learning",
]

const AllJobs = () => {
  const [searchParams, setSearchParams] = useSearchParams()

  // ── Filter state ──
  const [search, setSearch] = useState(searchParams.get("search") || "")
  const [location, setLocation] = useState(searchParams.get("location") || "")
  const [sources, setSources] = useState({ portal: true, aggregated: true })
  const [jobTypes, setJobTypes] = useState({
    remote: false, hybrid: false, onsite: false,
  })
  const [selectedSkills, setSelectedSkills] = useState([])
  const [page, setPage] = useState(1)
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  const debouncedSearch = useDebounce(search, 400)
  const debouncedLocation = useDebounce(location, 400)

  // Reset page when filters change
  useEffect(() => { setPage(1) }, [
    debouncedSearch, debouncedLocation, sources, jobTypes, selectedSkills,
  ])

  // Build query params
  const buildParams = () => {
    const params = { page, limit: 10 }

    if (debouncedSearch) params.search = debouncedSearch
    if (debouncedLocation) params.location = debouncedLocation

    // Source filter
    const activeSources = Object.entries(sources)
      .filter(([, v]) => v)
      .map(([k]) => k)
    if (activeSources.length === 1) params.source = activeSources[0]

    // Job type filter
    const activeTypes = Object.entries(jobTypes)
      .filter(([, v]) => v)
      .map(([k]) => k)
    if (activeTypes.length === 1) params.jobType = activeTypes[0]

    if (selectedSkills.length > 0)
      params.skills = selectedSkills.join(",")

    return params
  }

  const { data, isLoading, isError } = useQuery({
    queryKey: ["jobs", buildParams()],
    queryFn: () => getAllJobs(buildParams()),
    keepPreviousData: true,
  })

  const jobs = data?.data?.jobs || []
  const pagination = data?.data?.pagination || {}
  const total = pagination.total || 0
  const totalPages = pagination.totalPages || 1

  // Active filter count for mobile badge
  const activeFilterCount =
    Object.values(jobTypes).filter(Boolean).length +
    selectedSkills.length +
    (!(sources.portal && sources.aggregated) ? 1 : 0)

  const clearAllFilters = () => {
    setSources({ portal: true, aggregated: true })
    setJobTypes({ remote: false, hybrid: false, onsite: false })
    setSelectedSkills([])
  }

  const toggleSkill = (skill) => {
    setSelectedSkills((prev) =>
      prev.includes(skill)
        ? prev.filter((s) => s !== skill)
        : [...prev, skill]
    )
  }

  // ── Filter sidebar content ──
  const FilterPanel = () => (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
        }}
      >
        <span
          style={{
            fontSize: "14px",
            fontWeight: 600,
            color: "#111827",
          }}
        >
          Filters
        </span>
        {activeFilterCount > 0 && (
          <button
            onClick={clearAllFilters}
            style={{
              fontSize: "12px",
              color: "#6b7280",
              background: "none",
              border: "none",
              cursor: "pointer",
            }}
          >
            Clear all
          </button>
        )}
      </div>

      {/* Source */}
      <div style={{ marginBottom: "20px" }}>
        <p
          style={{
            fontSize: "12px",
            fontWeight: 600,
            color: "#111827",
            marginBottom: "10px",
            textTransform: "uppercase",
            letterSpacing: "0.05em",
          }}
        >
          Source
        </p>
        <FilterCheckbox
          label="Portal Jobs"
          checked={sources.portal}
          onChange={() =>
            setSources((p) => ({ ...p, portal: !p.portal }))
          }
        />
        <FilterCheckbox
          label="External Jobs"
          checked={sources.aggregated}
          onChange={() =>
            setSources((p) => ({ ...p, aggregated: !p.aggregated }))
          }
        />
      </div>

      <div
        style={{
          height: "1px",
          background: "#f3f4f6",
          marginBottom: "20px",
        }}
      />

      {/* Job type */}
      <div style={{ marginBottom: "20px" }}>
        <p
          style={{
            fontSize: "12px",
            fontWeight: 600,
            color: "#111827",
            marginBottom: "10px",
            textTransform: "uppercase",
            letterSpacing: "0.05em",
          }}
        >
          Job Type
        </p>
        {["remote", "hybrid", "onsite"].map((type) => (
          <FilterCheckbox
            key={type}
            label={type.charAt(0).toUpperCase() + type.slice(1)}
            checked={jobTypes[type]}
            onChange={() =>
              setJobTypes((p) => ({ ...p, [type]: !p[type] }))
            }
          />
        ))}
      </div>

      <div
        style={{
          height: "1px",
          background: "#f3f4f6",
          marginBottom: "20px",
        }}
      />

      {/* Skills */}
      <div>
        <p
          style={{
            fontSize: "12px",
            fontWeight: 600,
            color: "#111827",
            marginBottom: "10px",
            textTransform: "uppercase",
            letterSpacing: "0.05em",
          }}
        >
          Skills
        </p>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "6px",
          }}
        >
          {SKILLS_OPTIONS.map((skill) => (
            <button
              key={skill}
              onClick={() => toggleSkill(skill)}
              style={{
                fontSize: "12px",
                padding: "4px 10px",
                borderRadius: "99px",
                border: `1px solid ${
                  selectedSkills.includes(skill) ? "#111827" : "#e5e7eb"
                }`,
                background: selectedSkills.includes(skill)
                  ? "#111827"
                  : "white",
                color: selectedSkills.includes(skill)
                  ? "white"
                  : "#374151",
                cursor: "pointer",
                transition: "all 0.15s",
              }}
            >
              {skill}
            </button>
          ))}
        </div>
      </div>
    </div>
  )

  return (
    <div style={{ minHeight: "100vh", background: "#f9fafb" }}>

      {/* ── Search bar ── */}
      <div
        style={{
          background: "white",
          borderBottom: "1px solid #e5e7eb",
          padding: "16px 24px",
        }}
      >
        <div
          style={{
            maxWidth: "900px",
            margin: "0 auto",
            display: "flex",
            gap: "10px",
          }}
        >
          {/* Search input */}
          <div style={{ flex: 2, position: "relative" }}>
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
              placeholder="Search by title, skill, or company..."
              style={{
                width: "100%",
                border: "1px solid #d1d5db",
                borderRadius: "8px",
                padding: "10px 12px 10px 36px",
                fontSize: "14px",
                color: "#111827",
                outline: "none",
                boxSizing: "border-box",
              }}
              onFocus={(e) => (e.target.style.borderColor = "#6b7280")}
              onBlur={(e) => (e.target.style.borderColor = "#d1d5db")}
            />
          </div>

          {/* Location input */}
          <div style={{ flex: 1, position: "relative" }}>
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
                borderRadius: "8px",
                padding: "10px 12px 10px 36px",
                fontSize: "14px",
                color: "#111827",
                outline: "none",
                boxSizing: "border-box",
              }}
              onFocus={(e) => (e.target.style.borderColor = "#6b7280")}
              onBlur={(e) => (e.target.style.borderColor = "#d1d5db")}
            />
          </div>

          {/* Mobile filter button */}
          <button
            className="md:hidden"
            onClick={() => setMobileFiltersOpen(true)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              border: "1px solid #d1d5db",
              borderRadius: "8px",
              padding: "10px 14px",
              fontSize: "13px",
              color: "#374151",
              background: "white",
              cursor: "pointer",
              position: "relative",
            }}
          >
            <IconFilter size={15} />
            Filters
            {activeFilterCount > 0 && (
              <span
                style={{
                  position: "absolute",
                  top: "-6px",
                  right: "-6px",
                  background: "#111827",
                  color: "white",
                  fontSize: "10px",
                  width: "16px",
                  height: "16px",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* ── Main content ── */}
      <div
        style={{
          maxWidth: "900px",
          margin: "0 auto",
          padding: "20px 24px",
          display: "grid",
          gridTemplateColumns: "220px 1fr",
          gap: "20px",
        }}
        className="md:grid-cols-[220px_1fr]"
      >

        {/* ── Desktop filter sidebar ── */}
        <div className="hidden md:block">
          <div
            style={{
              background: "white",
              border: "1px solid #e5e7eb",
              borderRadius: "12px",
              padding: "20px",
              position: "sticky",
              top: "76px",
            }}
          >
            <FilterPanel />
          </div>
        </div>

        {/* ── Job list ── */}
        <div>

          {/* Results header */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "14px",
            }}
          >
            <div>
              <span
                style={{
                  fontSize: "15px",
                  fontWeight: 600,
                  color: "#111827",
                }}
              >
                {isLoading ? "Loading..." : `${total} jobs found`}
              </span>
              {totalPages > 1 && (
                <span
                  style={{
                    fontSize: "12px",
                    color: "#9ca3af",
                    marginLeft: "8px",
                  }}
                >
                  page {page} of {totalPages}
                </span>
              )}
            </div>
          </div>

          {/* Active filter pills */}
          {activeFilterCount > 0 && (
            <div
              style={{
                display: "flex",
                gap: "6px",
                flexWrap: "wrap",
                marginBottom: "14px",
              }}
            >
              {Object.entries(jobTypes)
                .filter(([, v]) => v)
                .map(([k]) => (
                  <div
                    key={k}
                    style={{
                      display: "flex",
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
                    {k}
                    <IconX
                      size={12}
                      style={{ cursor: "pointer" }}
                      onClick={() =>
                        setJobTypes((p) => ({ ...p, [k]: false }))
                      }
                    />
                  </div>
                ))}
              {selectedSkills.map((skill) => (
                <div
                  key={skill}
                  style={{
                    display: "flex",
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
                    onClick={() => toggleSkill(skill)}
                  />
                </div>
              ))}
            </div>
          )}

          {/* Loading state */}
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
                style={{
                  animation: "spin 1s linear infinite",
                }}
              />
            </div>
          )}

          {/* Error state */}
          {isError && (
            <div
              style={{
                textAlign: "center",
                padding: "60px 0",
                color: "#6b7280",
              }}
            >
              <p style={{ fontSize: "15px", marginBottom: "8px" }}>
                Failed to load jobs
              </p>
              <p style={{ fontSize: "13px" }}>
                Make sure the server is running
              </p>
            </div>
          )}

          {/* Empty state */}
          {!isLoading && !isError && jobs.length === 0 && (
            <div
              style={{
                textAlign: "center",
                padding: "60px 0",
                color: "#6b7280",
              }}
            >
              <p
                style={{
                  fontSize: "15px",
                  fontWeight: 500,
                  marginBottom: "6px",
                  color: "#111827",
                }}
              >
                No jobs found
              </p>
              <p style={{ fontSize: "13px" }}>
                Try adjusting your filters or search term
              </p>
              {activeFilterCount > 0 && (
                <button
                  onClick={clearAllFilters}
                  style={{
                    marginTop: "12px",
                    fontSize: "13px",
                    color: "#111827",
                    background: "none",
                    border: "1px solid #d1d5db",
                    borderRadius: "8px",
                    padding: "8px 16px",
                    cursor: "pointer",
                  }}
                >
                  Clear all filters
                </button>
              )}
            </div>
          )}

          {/* Job cards */}
          {!isLoading && !isError && jobs.length > 0 && (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "10px",
                marginBottom: "20px",
              }}
            >
              {jobs.map((job) => (
                <JobCard key={job._id} job={job} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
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
                  width: "32px",
                  height: "32px",
                  borderRadius: "8px",
                  border: "1px solid #e5e7eb",
                  background: "white",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: page === 1 ? "not-allowed" : "pointer",
                  color: page === 1 ? "#d1d5db" : "#374151",
                }}
              >
                <IconChevronLeft size={16} />
              </button>

              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const pageNum = i + 1
                return (
                  <button
                    key={pageNum}
                    onClick={() => setPage(pageNum)}
                    style={{
                      width: "32px",
                      height: "32px",
                      borderRadius: "8px",
                      border: "1px solid #e5e7eb",
                      background: page === pageNum ? "#111827" : "white",
                      color: page === pageNum ? "white" : "#374151",
                      fontSize: "13px",
                      cursor: "pointer",
                      fontWeight: page === pageNum ? 500 : 400,
                    }}
                  >
                    {pageNum}
                  </button>
                )
              })}

              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                style={{
                  width: "32px",
                  height: "32px",
                  borderRadius: "8px",
                  border: "1px solid #e5e7eb",
                  background: "white",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: page === totalPages ? "not-allowed" : "pointer",
                  color: page === totalPages ? "#d1d5db" : "#374151",
                }}
              >
                <IconChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ── Mobile filter drawer ── */}
      {mobileFiltersOpen && (
        <>
          <div
            onClick={() => setMobileFiltersOpen(false)}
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
              left: 0,
              top: 0,
              bottom: 0,
              width: "280px",
              background: "white",
              zIndex: 50,
              padding: "20px",
              overflowY: "auto",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "20px",
              }}
            >
              <span
                style={{
                  fontSize: "16px",
                  fontWeight: 600,
                  color: "#111827",
                }}
              >
                Filters
              </span>
              <button
                onClick={() => setMobileFiltersOpen(false)}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "#6b7280",
                }}
              >
                <IconX size={20} />
              </button>
            </div>
            <FilterPanel />
          </div>
        </>
      )}

      {/* Spin animation */}
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}

export default AllJobs