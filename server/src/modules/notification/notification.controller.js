import asyncHandler from "../../utils/asyncHandler.js"
import ApiResponse from "../../utils/ApiResponse.js"
import {
  getNotifications,
  markOneRead,
  markAllRead,
} from "./notification.service.js"

// ─────────────────────────────────────────────
// 1. GET ALL NOTIFICATIONS
// ─────────────────────────────────────────────
export const handleGetNotifications = asyncHandler(async (req, res) => {
  // Works for both candidate and recruiter
  // req.user is set by verifyJWT
  const userId = req.user._id

  const filters = {
    read: req.query.read,         // optional — "true" | "false"
    page: req.query.page || 1,
    limit: req.query.limit || 20,
  }

  const { notifications, unreadCount, pagination } = await getNotifications(
    userId,
    filters
  )

  return res
    .status(200)
    .json(
      new ApiResponse(200, "Notifications fetched successfully", {
        notifications,
        unreadCount,
        pagination,
      })
    )
})

// ─────────────────────────────────────────────
// 2. MARK ONE NOTIFICATION AS READ
// ─────────────────────────────────────────────
export const handleMarkOneRead = asyncHandler(async (req, res) => {
  const userId = req.user._id
  const { id } = req.params

  const { notification } = await markOneRead(id, userId)

  return res
    .status(200)
    .json(
      new ApiResponse(200, "Notification marked as read", { notification })
    )
})

// ─────────────────────────────────────────────
// 3. MARK ALL NOTIFICATIONS AS READ
// ─────────────────────────────────────────────
export const handleMarkAllRead = asyncHandler(async (req, res) => {
  const userId = req.user._id

  await markAllRead(userId)

  return res
    .status(200)
    .json(new ApiResponse(200, "All notifications marked as read", {}))
})