import { Router } from "express"
import {
  handleGetNotifications,
  handleMarkOneRead,
  handleMarkAllRead,
} from "./notification.controller.js"
import { verifyJWT } from "../../middleware/auth.middleware.js"

const router = Router()

// ── All notification routes require auth ──
// Both candidates and recruiters can access
// No role middleware — verifyJWT is enough
// req.user._id filters notifications per user automatically

// Static routes first
router.get("/", verifyJWT, handleGetNotifications)
router.put("/read-all", verifyJWT, handleMarkAllRead)

// Dynamic routes after
router.put("/:id/read", verifyJWT, handleMarkOneRead)

export default router