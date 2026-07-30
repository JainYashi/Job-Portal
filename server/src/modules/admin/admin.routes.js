import { Router } from "express"
import {
  handleGetAnalytics,
  handleGetAllRecruiters,
  handleApproveRecruiter,
  handleRejectRecruiter,
  handleAdjustTrustScore,
  handleSuspendRecruiter,
  handleUnsuspendRecruiter,
  handleGetAllJobsAdmin,
  handleApproveJob,
  handleRejectJob,
  handleDeleteJob,
  handleGetAllUsers,
  handleBlockUser,
  handleUnblockUser,
  handleGetAllReports,
  handleDismissReport,
  handleActionReport,
} from "./admin.controller.js"
import { verifyJWT } from "../../middleware/auth.middleware.js"
import { isAdmin } from "../../middleware/role.middleware.js"

const router = Router()

// ── All admin routes need verifyJWT + isAdmin ──
// Apply both as base middleware for entire router
router.use(verifyJWT, isAdmin)

// ─────────────────────────────────────────────
// ANALYTICS
// ─────────────────────────────────────────────
router.get("/analytics", handleGetAnalytics)

// ─────────────────────────────────────────────
// RECRUITER MANAGEMENT
// Static routes before dynamic /:id
// ─────────────────────────────────────────────
router.get("/recruiters", handleGetAllRecruiters)
router.patch("/recruiters/:id/approve", handleApproveRecruiter)
router.patch("/recruiters/:id/reject", handleRejectRecruiter)
router.patch("/recruiters/:id/trust-score", handleAdjustTrustScore)
router.patch("/recruiters/:id/suspend", handleSuspendRecruiter)
router.patch("/recruiters/:id/unsuspend", handleUnsuspendRecruiter)

// ─────────────────────────────────────────────
// JOB MODERATION
// ─────────────────────────────────────────────
router.get("/jobs", handleGetAllJobsAdmin)
router.patch("/jobs/:id/approve", handleApproveJob)
router.patch("/jobs/:id/reject", handleRejectJob)
router.delete("/jobs/:id", handleDeleteJob)

// ─────────────────────────────────────────────
// USER MANAGEMENT
// ─────────────────────────────────────────────
router.get("/users", handleGetAllUsers)
router.patch("/users/:id/block", handleBlockUser)
router.patch("/users/:id/unblock", handleUnblockUser)

// ─────────────────────────────────────────────
// REPORT HANDLING
// ─────────────────────────────────────────────
router.get("/reports", handleGetAllReports)
router.patch("/reports/:id/dismiss", handleDismissReport)
router.patch("/reports/:id/action", handleActionReport)

export default router