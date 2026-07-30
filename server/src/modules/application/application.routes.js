import { Router } from "express"
import {
  handleApplyToJob,
  handleGetMyApplications,
  handleWithdrawApplication,
  handleGetJobApplications,
  handleUpdateApplicationStatus,
  handleMarkApplicationViewed,
  handleTrackExternalJob,
  handleUpdateTrackedJob,
  handleGetTrackedJobs,
} from "./application.controller.js"
import { verifyJWT } from "../../middleware/auth.middleware.js"
import { isCandidate, isRecruiter } from "../../middleware/role.middleware.js"
import { uploadResume } from "../../middleware/upload.middleware.js"

const router = Router()

// ─────────────────────────────────────────────
// IMPORTANT — Static routes before dynamic /:id
// Same rule as job routes
// ─────────────────────────────────────────────

// ── Candidate — static routes first ──
router.get("/my", verifyJWT, isCandidate, handleGetMyApplications)

// Track routes — must be before /:id
router.get("/track/my", verifyJWT, isCandidate, handleGetTrackedJobs)
router.post("/track", verifyJWT, isCandidate, handleTrackExternalJob)
router.patch("/track/:id", verifyJWT, isCandidate, handleUpdateTrackedJob)

// ── Candidate — dynamic routes ──
// uploadResume.single("resume") — optional file upload
// If no file sent → req.file is undefined → profile resume used
router.post(
  "/",
  verifyJWT,
  isCandidate,
  uploadResume.single("resume"),
  handleApplyToJob
)
router.patch("/:id/withdraw", verifyJWT, isCandidate, handleWithdrawApplication)

// ── Recruiter routes ──
router.patch("/:id/status", verifyJWT, isRecruiter, handleUpdateApplicationStatus)
router.put("/:id/view", verifyJWT, isRecruiter, handleMarkApplicationViewed)

export default router