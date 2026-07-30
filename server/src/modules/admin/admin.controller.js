import asyncHandler from "../../utils/asyncHandler.js"
import ApiResponse from "../../utils/ApiResponse.js"
import {
  getAnalytics,
  getAllRecruiters,
  approveRecruiter,
  rejectRecruiter,
  adjustTrustScore,
  suspendRecruiter,
  unsuspendRecruiter,
  getAllJobsAdmin,
  approveJob,
  rejectJob,
  deleteJob,
  getAllUsers,
  blockUser,
  unblockUser,
  getAllReports,
  dismissReport,
  actionReport,
} from "./admin.service.js"

// ─────────────────────────────────────────────
// 1. ANALYTICS DASHBOARD
// ─────────────────────────────────────────────
export const handleGetAnalytics = asyncHandler(async (req, res) => {
  const analytics = await getAnalytics()

  return res
    .status(200)
    .json(
      new ApiResponse(200, "Analytics fetched successfully", analytics)
    )
})

// ─────────────────────────────────────────────
// 2. GET ALL RECRUITERS
// ─────────────────────────────────────────────
export const handleGetAllRecruiters = asyncHandler(async (req, res) => {
  const filters = {
    status: req.query.status,
    page: req.query.page || 1,
    limit: req.query.limit || 20,
  }

  const { recruiters, pagination } = await getAllRecruiters(filters)

  return res
    .status(200)
    .json(
      new ApiResponse(200, "Recruiters fetched successfully", {
        recruiters,
        pagination,
      })
    )
})

// ─────────────────────────────────────────────
// 3. APPROVE RECRUITER
// ─────────────────────────────────────────────
export const handleApproveRecruiter = asyncHandler(async (req, res) => {
  const { id } = req.params

  const { recruiter } = await approveRecruiter(id)

  return res
    .status(200)
    .json(
      new ApiResponse(200, "Recruiter approved successfully", { recruiter })
    )
})

// ─────────────────────────────────────────────
// 4. REJECT RECRUITER
// ─────────────────────────────────────────────
export const handleRejectRecruiter = asyncHandler(async (req, res) => {
  const { id } = req.params
  const { reason } = req.body

  const { recruiter } = await rejectRecruiter(id, reason)

  return res
    .status(200)
    .json(
      new ApiResponse(200, "Recruiter rejected", { recruiter })
    )
})

// ─────────────────────────────────────────────
// 5. ADJUST TRUST SCORE
// ─────────────────────────────────────────────
export const handleAdjustTrustScore = asyncHandler(async (req, res) => {
  const { id } = req.params
  const { trustScore } = req.body

  const { recruiter } = await adjustTrustScore(id, trustScore)

  return res
    .status(200)
    .json(
      new ApiResponse(200, "Trust score updated successfully", { recruiter })
    )
})

// ─────────────────────────────────────────────
// 6. SUSPEND RECRUITER
// ─────────────────────────────────────────────
export const handleSuspendRecruiter = asyncHandler(async (req, res) => {
  const { id } = req.params

  const { recruiter } = await suspendRecruiter(id)

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        "Recruiter suspended. Their active jobs have been paused.",
        { recruiter }
      )
    )
})

// ─────────────────────────────────────────────
// 7. UNSUSPEND RECRUITER
// ─────────────────────────────────────────────
export const handleUnsuspendRecruiter = asyncHandler(async (req, res) => {
  const { id } = req.params

  const { recruiter } = await unsuspendRecruiter(id)

  return res
    .status(200)
    .json(
      new ApiResponse(200, "Recruiter account restored", { recruiter })
    )
})

// ─────────────────────────────────────────────
// 8. GET ALL JOBS (Admin view)
// ─────────────────────────────────────────────
export const handleGetAllJobsAdmin = asyncHandler(async (req, res) => {
  const filters = {
    status: req.query.status,
    source: req.query.source,
    page: req.query.page || 1,
    limit: req.query.limit || 20,
  }

  const { jobs, pagination } = await getAllJobsAdmin(filters)

  return res
    .status(200)
    .json(
      new ApiResponse(200, "Jobs fetched successfully", { jobs, pagination })
    )
})

// ─────────────────────────────────────────────
// 9. APPROVE JOB
// ─────────────────────────────────────────────
export const handleApproveJob = asyncHandler(async (req, res) => {
  const { id } = req.params

  const { job } = await approveJob(id)

  return res
    .status(200)
    .json(
      new ApiResponse(200, "Job approved and is now live", { job })
    )
})

// ─────────────────────────────────────────────
// 10. REJECT JOB
// ─────────────────────────────────────────────
export const handleRejectJob = asyncHandler(async (req, res) => {
  const { id } = req.params
  const { reason } = req.body

  const { job } = await rejectJob(id, reason)

  return res
    .status(200)
    .json(new ApiResponse(200, "Job rejected", { job }))
})

// ─────────────────────────────────────────────
// 11. DELETE JOB
// ─────────────────────────────────────────────
export const handleDeleteJob = asyncHandler(async (req, res) => {
  const { id } = req.params

  await deleteJob(id)

  return res
    .status(200)
    .json(new ApiResponse(200, "Job deleted successfully", {}))
})

// ─────────────────────────────────────────────
// 12. GET ALL USERS
// ─────────────────────────────────────────────
export const handleGetAllUsers = asyncHandler(async (req, res) => {
  const filters = {
    isBlocked: req.query.isBlocked,
    page: req.query.page || 1,
    limit: req.query.limit || 20,
  }

  const { users, pagination } = await getAllUsers(filters)

  return res
    .status(200)
    .json(
      new ApiResponse(200, "Users fetched successfully", {
        users,
        pagination,
      })
    )
})

// ─────────────────────────────────────────────
// 13. BLOCK USER
// ─────────────────────────────────────────────
export const handleBlockUser = asyncHandler(async (req, res) => {
  const { id } = req.params

  await blockUser(id)

  return res
    .status(200)
    .json(new ApiResponse(200, "User blocked successfully", {}))
})

// ─────────────────────────────────────────────
// 14. UNBLOCK USER
// ─────────────────────────────────────────────
export const handleUnblockUser = asyncHandler(async (req, res) => {
  const { id } = req.params

  await unblockUser(id)

  return res
    .status(200)
    .json(new ApiResponse(200, "User unblocked successfully", {}))
})

// ─────────────────────────────────────────────
// 15. GET ALL REPORTS
// ─────────────────────────────────────────────
export const handleGetAllReports = asyncHandler(async (req, res) => {
  const filters = {
    page: req.query.page || 1,
    limit: req.query.limit || 20,
  }

  const { reports, pagination } = await getAllReports(filters)

  return res
    .status(200)
    .json(
      new ApiResponse(200, "Reports fetched successfully", {
        reports,
        pagination,
      })
    )
})

// ─────────────────────────────────────────────
// 16. DISMISS REPORT
// ─────────────────────────────────────────────
export const handleDismissReport = asyncHandler(async (req, res) => {
  const { id } = req.params

  await dismissReport(id)

  return res
    .status(200)
    .json(new ApiResponse(200, "Report dismissed", {}))
})

// ─────────────────────────────────────────────
// 17. ACTION REPORT
// ─────────────────────────────────────────────
export const handleActionReport = asyncHandler(async (req, res) => {
  const { id } = req.params
  const { action, note } = req.body

  const { message } = await actionReport(id, action, note)

  return res
    .status(200)
    .json(new ApiResponse(200, message, {}))
})