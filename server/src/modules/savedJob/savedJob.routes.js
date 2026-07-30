import { Router } from "express"
import {
  handleSaveJob,
  handleUnsaveJob,
  handleGetSavedJobs,
  handleIsJobSaved,
} from "./savedJob.controller.js"
import { verifyJWT } from "../../middleware/auth.middleware.js"
import { isCandidate } from "../../middleware/role.middleware.js"

const router = Router()

// ── All saved job routes are candidate only ──

// Static routes first
router.get("/", verifyJWT, isCandidate, handleGetSavedJobs)

// Dynamic routes after
router.post("/:jobId", verifyJWT, isCandidate, handleSaveJob)
router.delete("/:jobId", verifyJWT, isCandidate, handleUnsaveJob)
router.get("/:jobId/check", verifyJWT, isCandidate, handleIsJobSaved)

export default router