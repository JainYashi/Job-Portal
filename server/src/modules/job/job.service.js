import Job from "../../models/job.model.js"
import Application from "../../models/application.model.js"
import Recruiter from "../../models/recruiter.model.js"
import {
  generateJobDescription,
  improveJobDescription,
} from "../../utils/aiApi.js"
import ApiError from "../../utils/ApiError.js"
import { TRUST_SCORE, LIMITS, JOB_STATUS } from "../../../../shared/constants.js"
import Report from "../../models/report.model.js"
import { getIO } from "../../socket/socket.js"
// ─────────────────────────────────────────────
// 1. POST A JOB (Recruiter)
// ─────────────────────────────────────────────
export const postJob = async (recruiterId, jobData) => {
  const {
    title,
    description,
    skillsRequired,
    location,
    jobType,
    salaryRange,
    experienceRequired,
    maxApplications,
    expiresAt,
  } = jobData

  // Validate required fields
  if (!title || !description || !skillsRequired || !location || !jobType) {
    throw new ApiError(
      400,
      "Title, description, skills, location and jobType are required."
    )
  }

  if (!Array.isArray(skillsRequired) || skillsRequired.length === 0) {
    throw new ApiError(400, "At least one skill is required.")
  }

  // Get recruiter to check trust score
  const recruiter = await Recruiter.findById(recruiterId)
  if (!recruiter) {
    throw new ApiError(404, "Recruiter not found.")
  }

  // Trust score decides job status
  const jobStatus =
    recruiter.trustScore > TRUST_SCORE.THRESHOLD
      ? JOB_STATUS.ACTIVE
      : JOB_STATUS.PENDING

  // Calculate expiry — use provided date or default 30 days
  const jobExpiresAt = expiresAt
    ? new Date(expiresAt)
    : new Date(Date.now() + LIMITS.PORTAL_JOB_EXPIRY_DAYS * 24 * 60 * 60 * 1000)

  const job = await Job.create({
    title: title.trim(),
    company: recruiter.company.name,
    description: description.trim(),
    skillsRequired: skillsRequired.map((s) => s.trim()),
    location: location.trim(),
    jobType,
    salaryRange: salaryRange || { min: 0, max: 0 },
    experienceRequired: experienceRequired || "",
    source: "portal",
    status: jobStatus,
    createdBy: recruiterId,
    maxApplications: maxApplications || null,
    expiresAt: jobExpiresAt,
  })
const io = getIO();

io.to("admin").emit("admin:job-updated", {
  jobId: job._id,
  status: job.status,
});
  return { job, jobStatus }
}

// ─────────────────────────────────────────────
// 2. GET ALL JOBS (Public — with filters)
// ─────────────────────────────────────────────
export const getAllJobs = async (filters) => {
  const {
    source,
    jobType,
    location,
    skills,
    salaryMin,
    salaryMax,
    search,
    page = 1,
    limit = 10,
  } = filters

  // Build query object dynamically
  const query = {
    status: JOB_STATUS.ACTIVE,           // only show active jobs
    expiresAt: { $gt: new Date() },      // not expired
  }

  if (source) query.source = source

  if (jobType) query.jobType = jobType

  if (location) {
    // Case-insensitive partial match
    query.location = { $regex: location, $options: "i" }
  }

  if (skills) {
    // skills comes as comma-separated string → "React,Node.js"
    const skillsArray = skills.split(",").map((s) => s.trim())
    query.skillsRequired = { $in: skillsArray }
  }

  if (salaryMin || salaryMax) {
    query["salaryRange.min"] = { $gte: Number(salaryMin) || 0 }
    if (salaryMax) {
      query["salaryRange.max"] = { $lte: Number(salaryMax) }
    }
  }

  if (search) {
    // Search in title and description
    query.$or = [
      { title: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
    ]
  }

  const skip = (Number(page) - 1) * Number(limit)

  const [jobs, total] = await Promise.all([
    Job.find(query)
      .populate("createdBy", "name company")  // get recruiter name + company
      .sort({ createdAt: -1 })                // newest first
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

// ─────────────────────────────────────────────
// 3. GET PERSONALIZED FEED (Candidate)
// ─────────────────────────────────────────────
export const getJobFeed = async (candidate, filters) => {
  const { page = 1, limit = 10 } = filters

  const skip = (Number(page) - 1) * Number(limit)

  // Find jobs candidate already applied to
  // Exclude these from feed
  const appliedJobs = await Application.find({
    candidate: candidate._id,
  }).distinct("job")

  // Base query — always applied
  const baseQuery = {
    status: JOB_STATUS.ACTIVE,
    expiresAt: { $gt: new Date() },
    _id: { $nin: appliedJobs },           // exclude already applied
  }

  const candidateSkills = candidate.profile?.skills || []

  let jobs
  let total
  let isPersonalized = false

  if (candidateSkills.length > 0) {
    // Personalized — match by skills
    const personalizedQuery = {
      ...baseQuery,
      skillsRequired: { $in: candidateSkills },
    }

    const results = await Promise.all([
      Job.find(personalizedQuery)
        .populate("createdBy", "name company")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Job.countDocuments(personalizedQuery),
    ])

    jobs = results[0]
    total = results[1]
    isPersonalized = true

    // If skill-matched jobs are less than limit
    // fill remaining slots with popular jobs
    if (jobs.length < Number(limit)) {
      const remaining = Number(limit) - jobs.length
      const existingIds = jobs.map((j) => j._id)

      const popularJobs = await Job.find({
        ...baseQuery,
        _id: { $nin: [...appliedJobs, ...existingIds] },
        skillsRequired: { $nin: candidateSkills }, // not already matched
      })
        .populate("createdBy", "name company")
        .sort({ applicationsCount: -1 })           // most applied = popular
        .limit(remaining)

      jobs = [...jobs, ...popularJobs]
    }
  } else {
    // No skills — return popular jobs
    const results = await Promise.all([
      Job.find(baseQuery)
        .populate("createdBy", "name company")
        .sort({ applicationsCount: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Job.countDocuments(baseQuery),
    ])

    jobs = results[0]
    total = results[1]
    isPersonalized = false
  }

  return {
    jobs,
    isPersonalized,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit)),
    },
  }
}

// ─────────────────────────────────────────────
// 4. GET SINGLE JOB BY ID (Public)
// ─────────────────────────────────────────────
export const getJobById = async (jobId) => {
  const job = await Job.findById(jobId).populate(
    "createdBy",
    "name company"
  )

  if (!job) {
    throw new ApiError(404, "Job not found.")
  }

  // Don't show rejected or draft jobs publicly
  if (["draft", "rejected"].includes(job.status)) {
    throw new ApiError(404, "Job not found.")
  }

  return { job }
}

// ─────────────────────────────────────────────
// 5. UPDATE JOB (Recruiter — own jobs only)
// ─────────────────────────────────────────────
export const updateJob = async (jobId, recruiterId, updateData) => {
  const job = await Job.findById(jobId)

  if (!job) {
    throw new ApiError(404, "Job not found.")
  }

  // Ownership check
  if (job.createdBy.toString() !== recruiterId.toString()) {
    throw new ApiError(403, "You can only edit your own jobs.")
  }

  // Can only edit draft or paused jobs
  // Active jobs must be paused first
  if (job.status === JOB_STATUS.ACTIVE) {
    throw new ApiError(
      403,
      "Active jobs cannot be edited directly. Pause the job first."
    )
  }

  if ([JOB_STATUS.CLOSED, JOB_STATUS.EXPIRED, JOB_STATUS.REJECTED].includes(job.status)) {
    throw new ApiError(403, "This job cannot be edited.")
  }

  const allowedUpdates = [
    "title",
    "description",
    "skillsRequired",
    "location",
    "jobType",
    "salaryRange",
    "experienceRequired",
    "maxApplications",
    "expiresAt",
  ]

  // Only update allowed fields
  allowedUpdates.forEach((field) => {
    if (updateData[field] !== undefined) {
      job[field] = updateData[field]
    }
  })

  await job.save()

  return { job }
}

// ─────────────────────────────────────────────
// 6. UPDATE JOB STATUS (Recruiter)
// ─────────────────────────────────────────────
export const updateJobStatus = async (jobId, recruiterId, newStatus) => {
  const job = await Job.findById(jobId)

  if (!job) {
    throw new ApiError(404, "Job not found.")
  }

  // Ownership check
  if (job.createdBy.toString() !== recruiterId.toString()) {
    throw new ApiError(403, "You can only update your own jobs.")
  }

  // Define what transitions are allowed
  const allowedTransitions = {
    [JOB_STATUS.ACTIVE]: [JOB_STATUS.PAUSED, JOB_STATUS.CLOSED],
    [JOB_STATUS.PAUSED]: [JOB_STATUS.ACTIVE, JOB_STATUS.CLOSED],
    [JOB_STATUS.DRAFT]: [JOB_STATUS.ACTIVE],
  }

  const allowed = allowedTransitions[job.status] || []

  if (!allowed.includes(newStatus)) {
    throw new ApiError(
      400,
      `Cannot change status from "${job.status}" to "${newStatus}".`
    )
  }

  job.status = newStatus
  await job.save()

  return { job }
}

// ─────────────────────────────────────────────
// 7. GENERATE JOB DESCRIPTION (AI)
// ─────────────────────────────────────────────
export const generateDescription = async (data, recruiter) => {
  const { title, skills, jobType, experienceRequired, location } = data

  if (!title || !skills || !jobType) {
    throw new ApiError(
      400,
      "Title, skills, and jobType are required to generate a description."
    )
  }

  if (!Array.isArray(skills) || skills.length === 0) {
    throw new ApiError(400, "Skills must be a non-empty array.")
  }

  const description = await generateJobDescription({
    title,
    skills,
    jobType,
    experienceRequired,
    location,
    companyName: recruiter.company.name,
  })

  return { description }
}

// ─────────────────────────────────────────────
// 8. IMPROVE JOB DESCRIPTION (AI)
// ─────────────────────────────────────────────
export const improveDescription = async ({ description, title }) => {
  if (!description) {
    throw new ApiError(400, "Description is required.")
  }

  const improved = await improveJobDescription({ description, title })

  return { description: improved }
}

export const reportJob = async (jobId, candidateId, reason) => {
  if (!reason || reason.trim().length === 0) {
    throw new ApiError(400, "Reason is required to report a job.")
  }

  const job = await Job.findById(jobId)
  if (!job) {
    throw new ApiError(404, "Job not found.")
  }

  // Check already reported
  const existing = await Report.findOne({
    job: jobId,
    reportedBy: candidateId,
  })

  if (existing) {
    throw new ApiError(409, "You have already reported this job.")
  }

  const report = await Report.create({
    job: jobId,
    reportedBy: candidateId,
    reason: reason.trim(),
  })

  // Increment report count on job
  await Job.findByIdAndUpdate(jobId, {
    $inc: { reportCount: 1 },
  })

  return { report }
}