import Job from "../../models/job.model.js"
import Application from "../../models/application.model.js"
import ApiError from "../../utils/ApiError.js"

// ─────────────────────────────────────────────
// 1. GET RECRUITER DASHBOARD STATS
// ─────────────────────────────────────────────
export const getRecruiterDashboard = async (recruiterId) => {
  // Get all job IDs belonging to this recruiter first
  const recruiterJobIds = await Job.find({
    createdBy: recruiterId,
  }).distinct("_id")

  // All counts in parallel
  const [
    totalJobs,
    activeJobs,
    totalApplications,
    shortlisted,
    offered,
  ] = await Promise.all([
    Job.countDocuments({ createdBy: recruiterId }),
    Job.countDocuments({ createdBy: recruiterId, status: "active" }),
    Application.countDocuments({ job: { $in: recruiterJobIds } }),
    Application.countDocuments({
      job: { $in: recruiterJobIds },
      status: "shortlisted",
    }),
    Application.countDocuments({
      job: { $in: recruiterJobIds },
      status: "offered",
    }),
  ])

  return {
    stats: {
      totalJobs,
      activeJobs,
      totalApplications,
      shortlisted,
      offered,
    },
  }
}

// ─────────────────────────────────────────────
// 2. GET RECRUITER'S OWN JOBS
// ─────────────────────────────────────────────
export const getMyJobs = async (recruiterId, filters) => {
  const { status, page = 1, limit = 10 } = filters

  const query = { createdBy: recruiterId }
  if (status) query.status = status

  const skip = (Number(page) - 1) * Number(limit)

  const [jobs, total] = await Promise.all([
    Job.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Job.countDocuments(query),
  ])

  return {
    jobs,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit)),
    },
  }
}