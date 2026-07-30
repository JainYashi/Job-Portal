import asyncHandler from "../../utils/asyncHandler.js"
import ApiResponse from "../../utils/ApiResponse.js"
import {
  applyToJob,
  getMyApplications,
  withdrawApplication,
  getJobApplications,
  updateApplicationStatus,
  markApplicationViewed,
  trackExternalJob,
  updateTrackedJob,
  getTrackedJobs,
} from "./application.service.js"

// ─────────────────────────────────────────────
// 1. APPLY TO JOB
// ─────────────────────────────────────────────
export const handleApplyToJob = asyncHandler(async (req, res) => {
  const candidateId = req.user._id
  const { jobId, coverLetter } = req.body

  // req.file comes from uploadResume multer middleware
  // undefined if candidate didn't upload a new resume
  const resumeFile = req.file || null

  const { application } = await applyToJob(candidateId, jobId, {
    coverLetter,
    resumeFile,
  })

  return res
    .status(201)
    .json(
      new ApiResponse(201, "Application submitted successfully", {
        application,
      })
    )
})

// ─────────────────────────────────────────────
// 2. GET MY APPLICATIONS (Candidate dashboard)
// ─────────────────────────────────────────────
export const handleGetMyApplications = asyncHandler(async (req, res) => {
  const candidateId = req.user._id

  const filters = {
    status: req.query.status,
    page: req.query.page || 1,
    limit: req.query.limit || 10,
  }

  const { applications, stats, pagination } = await getMyApplications(
    candidateId,
    filters
  )

  return res
    .status(200)
    .json(
      new ApiResponse(200, "Applications fetched successfully", {
        applications,
        stats,
        pagination,
      })
    )
})

// ─────────────────────────────────────────────
// 3. WITHDRAW APPLICATION
// ─────────────────────────────────────────────
export const handleWithdrawApplication = asyncHandler(async (req, res) => {
  const candidateId = req.user._id
  const { id } = req.params

  const { application } = await withdrawApplication(id, candidateId)

  return res
    .status(200)
    .json(
      new ApiResponse(200, "Application withdrawn successfully", {
        application,
      })
    )
})

// ─────────────────────────────────────────────
// 4. GET JOB APPLICATIONS (Recruiter)
// ─────────────────────────────────────────────
export const handleGetJobApplications = asyncHandler(async (req, res) => {
  const recruiterId = req.user._id
  const { jobId } = req.params

  const filters = {
    status: req.query.status,
    page: req.query.page || 1,
    limit: req.query.limit || 20,
  }

  const { applications, stats, pagination } = await getJobApplications(
    jobId,
    recruiterId,
    filters
  )

  return res
    .status(200)
    .json(
      new ApiResponse(200, "Applications fetched successfully", {
        applications,
        stats,
        pagination,
      })
    )
})

// ─────────────────────────────────────────────
// 5. UPDATE APPLICATION STATUS (Recruiter)
// ─────────────────────────────────────────────
export const handleUpdateApplicationStatus = asyncHandler(async (req, res) => {
  const recruiterId = req.user._id
  const { id } = req.params
  const { status } = req.body

  if (!status) {
    return res
      .status(400)
      .json(new ApiResponse(400, "Status is required", {}))
  }

  const { application } = await updateApplicationStatus(
    id,
    recruiterId,
    status
  )

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        `Application status updated to "${status}" successfully`,
        { application }
      )
    )
})

// ─────────────────────────────────────────────
// 6. MARK APPLICATION AS VIEWED (Recruiter)
// ─────────────────────────────────────────────
export const handleMarkApplicationViewed = asyncHandler(async (req, res) => {
  const recruiterId = req.user._id
  const { id } = req.params

  const { application } = await markApplicationViewed(id, recruiterId)

  return res
    .status(200)
    .json(
      new ApiResponse(200, "Application marked as viewed", { application })
    )
})

// ─────────────────────────────────────────────
// 7. TRACK EXTERNAL JOB (Candidate)
// ─────────────────────────────────────────────
export const handleTrackExternalJob = asyncHandler(async (req, res) => {
  const candidateId = req.user._id
  const { jobId } = req.body

  if (!jobId) {
    return res
      .status(400)
      .json(new ApiResponse(400, "Job ID is required", {}))
  }

  const { tracked } = await trackExternalJob(candidateId, jobId)

  return res
    .status(201)
    .json(
      new ApiResponse(201, "Job added to your tracker", { tracked })
    )
})

// ─────────────────────────────────────────────
// 8. UPDATE TRACKED JOB STATUS (Candidate)
// ─────────────────────────────────────────────
export const handleUpdateTrackedJob = asyncHandler(async (req, res) => {
  const candidateId = req.user._id
  const { id } = req.params
  const { status } = req.body

  if (!status) {
    return res
      .status(400)
      .json(new ApiResponse(400, "Status is required", {}))
  }

  const { tracked } = await updateTrackedJob(id, candidateId, status)

  return res
    .status(200)
    .json(
      new ApiResponse(200, "Status updated successfully", { tracked })
    )
})

// ─────────────────────────────────────────────
// 9. GET MY TRACKED JOBS (Candidate dashboard)
// ─────────────────────────────────────────────
export const handleGetTrackedJobs = asyncHandler(async (req, res) => {
  const candidateId = req.user._id

  const { tracked, stats } = await getTrackedJobs(candidateId)

  return res
    .status(200)
    .json(
      new ApiResponse(200, "Tracked jobs fetched successfully", {
        tracked,
        stats,
      })
    )
})