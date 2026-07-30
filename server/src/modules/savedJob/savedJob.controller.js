import asyncHandler from "../../utils/asyncHandler.js"
import ApiResponse from "../../utils/ApiResponse.js"
import {
  saveJob,
  unsaveJob,
  getSavedJobs,
  isJobSaved,
} from "./savedJob.service.js"

// ─────────────────────────────────────────────
// 1. SAVE A JOB
// ─────────────────────────────────────────────
export const handleSaveJob = asyncHandler(async (req, res) => {
  const userId = req.user._id
  const { jobId } = req.params

  const { savedJob } = await saveJob(userId, jobId)

  return res
    .status(201)
    .json(
      new ApiResponse(201, "Job saved successfully", { savedJob })
    )
})

// ─────────────────────────────────────────────
// 2. UNSAVE A JOB
// ─────────────────────────────────────────────
export const handleUnsaveJob = asyncHandler(async (req, res) => {
  const userId = req.user._id
  const { jobId } = req.params

  await unsaveJob(userId, jobId)

  return res
    .status(200)
    .json(new ApiResponse(200, "Job removed from saved", {}))
})

// ─────────────────────────────────────────────
// 3. GET ALL SAVED JOBS
// ─────────────────────────────────────────────
export const handleGetSavedJobs = asyncHandler(async (req, res) => {
  const userId = req.user._id

  const filters = {
    page: req.query.page || 1,
    limit: req.query.limit || 10,
  }

  const { savedJobs, pagination } = await getSavedJobs(userId, filters)

  return res
    .status(200)
    .json(
      new ApiResponse(200, "Saved jobs fetched successfully", {
        savedJobs,
        pagination,
      })
    )
})

// ─────────────────────────────────────────────
// 4. CHECK IF JOB IS SAVED
// ─────────────────────────────────────────────
export const handleIsJobSaved = asyncHandler(async (req, res) => {
  const userId = req.user._id
  const { jobId } = req.params

  const { isSaved } = await isJobSaved(userId, jobId)

  return res
    .status(200)
    .json(
      new ApiResponse(200, "Check completed", { isSaved })
    )
})