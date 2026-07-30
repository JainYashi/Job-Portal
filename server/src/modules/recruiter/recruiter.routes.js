import { Router } from "express"
import { verifyJWT } from "../../middleware/auth.middleware.js"
import { isRecruiter } from "../../middleware/role.middleware.js"
import { handleGetJobApplications } from "../application/application.controller.js"
import { handleGetRecruiterDashboard, handleGetMyJobs } from "./recruiter.controller.js"

const router = Router()

// Dashboard + jobs
router.get("/dashboard", verifyJWT, isRecruiter, handleGetRecruiterDashboard)
router.get("/jobs", verifyJWT, isRecruiter, handleGetMyJobs)

// Applications for a specific job
router.get(
  "/jobs/:jobId/applications",
  verifyJWT,
  isRecruiter,
  handleGetJobApplications
)

export default router