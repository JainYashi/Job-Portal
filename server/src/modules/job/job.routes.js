import { Router } from "express"
import {
  handlePostJob,
  handleGetAllJobs,
  handleGetJobFeed,
  handleGetJobById,
  handleUpdateJob,
  handleUpdateJobStatus,
  handleGenerateDescription,
  handleImproveDescription,
  handleReportJob
} from "./job.controller.js"
import { verifyJWT } from "../../middleware/auth.middleware.js"
import { isRecruiter, isCandidate } from "../../middleware/role.middleware.js"

const router = Router()

// ── Public routes ──
router.get("/", handleGetAllJobs)

// ── Static routes MUST come before /:id ──
// If these are below /:id, Express matches "feed",
// "generate-description" etc. as job IDs
router.get("/feed", verifyJWT, isCandidate, handleGetJobFeed)
router.post(
  "/generate-description",
  verifyJWT,
  isRecruiter,
  handleGenerateDescription
)
router.post(
  "/improve-description",
  verifyJWT,
  isRecruiter,
  handleImproveDescription
)
router.post("/:id/report", verifyJWT, isCandidate, handleReportJob)
// ── Dynamic :id routes MUST come after static routes ──
router.get("/:id", handleGetJobById)
router.patch("/:id", verifyJWT, isRecruiter, handleUpdateJob)
router.patch("/:id/status", verifyJWT, isRecruiter, handleUpdateJobStatus)

// ── Recruiter post job ──
router.post("/", verifyJWT, isRecruiter, handlePostJob)

export default router