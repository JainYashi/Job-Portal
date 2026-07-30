import Notification from "../../models/notification.model.js"
import ApiError from "../../utils/ApiError.js"
import { getIO } from "../../socket/socket.js"

// ─────────────────────────────────────────────
// CORE UTILITY — used by ALL other services
// application.service.js imports this
// ─────────────────────────────────────────────
export const createNotification = async ({
  recipientId,
  recipientModel,
  type,
  message,
  link,
}) => {
  try {
   const notification = await Notification.create({
      recipient: recipientId,
      recipientModel,
      type,
      message,
      link: link || "",
    })

    const io = getIO();
    console.log("========== EMITTING ==========");
console.log("Recipient:", recipientId.toString());
console.log("Rooms:", io.sockets.adapter.rooms);

    io.to(recipientId.toString()).emit("notification:new", {
      notification,
    });
  } catch (error) {
    // Never crash main operation if notification fails
    console.error("Notification creation failed:", error.message)
  }
}

// ─────────────────────────────────────────────
// 1. GET ALL NOTIFICATIONS (candidate or recruiter)
// ─────────────────────────────────────────────
export const getNotifications = async (userId, filters) => {
  const { read, page = 1, limit = 20 } = filters

  const query = { recipient: userId }

  // Filter by read status if provided
  // ?read=false → only unread
  // ?read=true  → only read
  // no param    → all
  if (read !== undefined) {
    query.read = read === "true"
  }

  const skip = (Number(page) - 1) * Number(limit)

  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Notification.countDocuments(query),
    Notification.countDocuments({
      recipient: userId,
      read: false,
    }),
  ])

  return {
    notifications,
    unreadCount,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit)),
    },
  }
}

// ─────────────────────────────────────────────
// 2. MARK ONE NOTIFICATION AS READ
// ─────────────────────────────────────────────
export const markOneRead = async (notificationId, userId) => {
  const notification = await Notification.findById(notificationId)

  if (!notification) {
    throw new ApiError(404, "Notification not found.")
  }

  // Ownership check — can only mark your own notifications
  if (notification.recipient.toString() !== userId.toString()) {
    throw new ApiError(403, "Access denied.")
  }

  notification.read = true
  await notification.save()

  return { notification }
}

// ─────────────────────────────────────────────
// 3. MARK ALL NOTIFICATIONS AS READ
// ─────────────────────────────────────────────
export const markAllRead = async (userId) => {
  await Notification.updateMany(
    { recipient: userId, read: false },
    { $set: { read: true } }
  )

  return { message: "All notifications marked as read" }
}