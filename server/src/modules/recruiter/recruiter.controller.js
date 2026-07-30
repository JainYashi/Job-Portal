import asyncHandler from "../../utils/asyncHandler.js"
import ApiResponse from "../../utils/ApiResponse.js"
import {
  getRecruiterDashboard,
  getMyJobs,
} from "./recruiter.service.js"

// ─────────────────────────────────────────────
// RECRUITER DASHBOARD
// ─────────────────────────────────────────────
export const handleGetRecruiterDashboard = asyncHandler(async (req, res) => {
  const recruiterId = req.user._id

  const { stats } = await getRecruiterDashboard(recruiterId)

  return res
    .status(200)
    .json(
      new ApiResponse(200, "Dashboard fetched successfully", { stats })
    )
})

// ─────────────────────────────────────────────
// GET RECRUITER'S OWN JOBS
// ─────────────────────────────────────────────
export const handleGetMyJobs = asyncHandler(async (req, res) => {
  const recruiterId = req.user._id

  const filters = {
    status: req.query.status,
    page: req.query.page || 1,
    limit: req.query.limit || 10,
  }

  const { jobs, pagination } = await getMyJobs(recruiterId, filters)

  return res
    .status(200)
    .json(
      new ApiResponse(200, "Jobs fetched successfully", { jobs, pagination })
    )
})