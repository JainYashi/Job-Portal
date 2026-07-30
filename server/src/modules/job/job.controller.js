import asyncHandler from "../../utils/asyncHandler.js"
import ApiResponse from "../../utils/ApiResponse.js"
import {
  postJob,
  getAllJobs,
  getJobFeed,
  getJobById,
  updateJob,
  updateJobStatus,
  generateDescription,
  improveDescription,
} from "./job.service.js"
import { reportJob } from "./job.service.js"
// ─────────────────────────────────────────────
// 1. POST A JOB
// ─────────────────────────────────────────────
export const handlePostJob = asyncHandler(async (req, res) => {
  // req.user is the recruiter — set by verifyJWT
  const recruiterId = req.user._id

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
  } = req.body

  const { job, jobStatus } = await postJob(recruiterId, {
    title,
    description,
    skillsRequired,
    location,
    jobType,
    salaryRange,
    experienceRequired,
    maxApplications,
    expiresAt,
  })

  // Message tells recruiter if job is live or pending
  const message =
    jobStatus === "active"
      ? "Job posted successfully and is now live."
      : "Job posted successfully. It will be reviewed by our team before going live."

  return res
    .status(201)
    .json(new ApiResponse(201, message, { job }))
})

// ─────────────────────────────────────────────
// 2. GET ALL JOBS (Public)
// ─────────────────────────────────────────────
export const handleGetAllJobs = asyncHandler(async (req, res) => {
  // All filters come from query params
  // e.g. /jobs?jobType=remote&skills=React,Node.js&page=1
  const filters = {
    source: req.query.source,
    jobType: req.query.jobType,
    location: req.query.location,
    skills: req.query.skills,
    salaryMin: req.query.salaryMin,
    salaryMax: req.query.salaryMax,
    search: req.query.search,
    page: req.query.page || 1,
    limit: req.query.limit || 10,
  }

  const { jobs, pagination } = await getAllJobs(filters)

  return res
    .status(200)
    .json(new ApiResponse(200, "Jobs fetched successfully", { jobs, pagination }))
})

// ─────────────────────────────────────────────
// 3. GET PERSONALIZED FEED (Candidate)
// ─────────────────────────────────────────────
export const handleGetJobFeed = asyncHandler(async (req, res) => {
  // req.user is the candidate — set by verifyJWT
  const candidate = req.user

  const filters = {
    page: req.query.page || 1,
    limit: req.query.limit || 10,
  }

  const { jobs, isPersonalized, pagination } = await getJobFeed(
    candidate,
    filters
  )

  const message = isPersonalized
    ? "Personalized feed fetched successfully"
    : "Popular jobs fetched. Complete your profile to get personalized recommendations."

  return res
    .status(200)
    .json(
      new ApiResponse(200, message, { jobs, isPersonalized, pagination })
    )
})

// ─────────────────────────────────────────────
// 4. GET SINGLE JOB BY ID (Public)
// ─────────────────────────────────────────────
export const handleGetJobById = asyncHandler(async (req, res) => {
  const { id } = req.params

  const { job } = await getJobById(id)

  return res
    .status(200)
    .json(new ApiResponse(200, "Job fetched successfully", { job }))
})

// ─────────────────────────────────────────────
// 5. UPDATE JOB (Recruiter)
// ─────────────────────────────────────────────
export const handleUpdateJob = asyncHandler(async (req, res) => {
  const { id } = req.params
  const recruiterId = req.user._id

  const { job } = await updateJob(id, recruiterId, req.body)

  return res
    .status(200)
    .json(new ApiResponse(200, "Job updated successfully", { job }))
})

// ─────────────────────────────────────────────
// 6. UPDATE JOB STATUS (Recruiter)
// ─────────────────────────────────────────────
export const handleUpdateJobStatus = asyncHandler(async (req, res) => {
  const { id } = req.params
  const recruiterId = req.user._id
  const { status } = req.body

  if (!status) {
    return res
      .status(400)
      .json(new ApiResponse(400, "Status is required", {}))
  }

  const { job } = await updateJobStatus(id, recruiterId, status)

  return res
    .status(200)
    .json(
      new ApiResponse(200, `Job status updated to "${status}" successfully`, {
        job,
      })
    )
})

// ─────────────────────────────────────────────
// 7. GENERATE JOB DESCRIPTION (AI)
// ─────────────────────────────────────────────
export const handleGenerateDescription = asyncHandler(async (req, res) => {
  const { title, skills, jobType, experienceRequired, location } = req.body

  // Pass recruiter info so AI knows the company name
  const recruiter = req.user

  const { description } = await generateDescription(
    { title, skills, jobType, experienceRequired, location },
    recruiter
  )

  return res
    .status(200)
    .json(
      new ApiResponse(200, "Job description generated successfully", {
        description,
      })
    )
})

// ─────────────────────────────────────────────
// 8. IMPROVE JOB DESCRIPTION (AI)
// ─────────────────────────────────────────────
export const handleImproveDescription = asyncHandler(async (req, res) => {
  const { description, title } = req.body

  const { description: improved } = await improveDescription({
    description,
    title,
  })

  return res
    .status(200)
    .json(
      new ApiResponse(200, "Job description improved successfully", {
        description: improved,
      })
    )
})

export const handleReportJob = asyncHandler(async (req, res) => {
  const candidateId = req.user._id
  const { id } = req.params
  const { reason } = req.body

  const { report } = await reportJob(id, candidateId, reason)

  return res
    .status(201)
    .json(new ApiResponse(201, "Report submitted. Our team will review it.", { report }))
})