import mongoose from "mongoose"
import User from "../../models/user.model.js"
import Recruiter from "../../models/recruiter.model.js"
import Job from "../../models/job.model.js"
import Application from "../../models/application.model.js"
import Report from "../../models/report.model.js"
import Notification from "../../models/notification.model.js"
import ApiError from "../../utils/ApiError.js"
import { createNotification } from "../notification/notification.service.js"
import {
  NOTIFICATION_TYPES,
  TRUST_SCORE,
  JOB_STATUS,
} from "../../../../shared/constants.js"
import { getIO } from "../../socket/socket.js"

// Reuse Admin model safely
const Admin = mongoose.models.Admin ||
  mongoose.model("Admin", new mongoose.Schema({
    name: String,
    email: { type: String, unique: true },
    password: { type: String, select: false },
    role: { type: String, default: "admin" },
  }))

// ─────────────────────────────────────────────
// 1. ANALYTICS DASHBOARD
// ─────────────────────────────────────────────
export const getAnalytics = async () => {
  const [
    totalUsers,
    blockedUsers,
    newUsersThisWeek,
    newUsersThisMonth,
    totalRecruiters,
    approvedRecruiters,
    pendingRecruiters,
    rejectedRecruiters,
    suspendedRecruiters,
    totalJobs,
    activeJobs,
    pendingJobs,
    aggregatedJobs,
    expiredJobs,
    totalApplications,
    applicationsByStatus,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ isBlocked: true }),
    User.countDocuments({
      createdAt: {
        $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      },
    }),
    User.countDocuments({
      createdAt: {
        $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      },
    }),
    Recruiter.countDocuments(),
    Recruiter.countDocuments({ status: "approved" }),
    Recruiter.countDocuments({ status: "pending" }),
    Recruiter.countDocuments({ status: "rejected" }),
    Recruiter.countDocuments({ status: "suspended" }),
    Job.countDocuments(),
    Job.countDocuments({ status: "active" }),
    Job.countDocuments({ status: "pending" }),
    Job.countDocuments({ source: "aggregated" }),
    Job.countDocuments({ status: "expired" }),
    Application.countDocuments(),
    Application.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
  ])

  // Convert applications by status array to object
  const appStatusObj = {
    applied: 0,
    under_review: 0,
    shortlisted: 0,
    interview_scheduled: 0,
    offered: 0,
    rejected: 0,
    withdrawn: 0,
  }

  applicationsByStatus.forEach(({ _id, count }) => {
    appStatusObj[_id] = count
  })

  return {
    users: {
      total: totalUsers,
      blocked: blockedUsers,
      newThisWeek: newUsersThisWeek,
      newThisMonth: newUsersThisMonth,
    },
    recruiters: {
      total: totalRecruiters,
      approved: approvedRecruiters,
      pending: pendingRecruiters,
      rejected: rejectedRecruiters,
      suspended: suspendedRecruiters,
    },
    jobs: {
      total: totalJobs,
      active: activeJobs,
      pending: pendingJobs,
      aggregated: aggregatedJobs,
      expired: expiredJobs,
    },
    applications: {
      total: totalApplications,
      byStatus: appStatusObj,
    },
  }
}

// ─────────────────────────────────────────────
// 2. GET ALL RECRUITERS
// ─────────────────────────────────────────────
export const getAllRecruiters = async (filters) => {
  const { status, page = 1, limit = 20 } = filters

  const query = {}
  if (status) query.status = status

  const skip = (Number(page) - 1) * Number(limit)

  const [recruiters, total] = await Promise.all([
    Recruiter.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Recruiter.countDocuments(query),
  ])

  return {
    recruiters,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit)),
    },
  }
}

// ─────────────────────────────────────────────
// 3. APPROVE RECRUITER
// ─────────────────────────────────────────────
export const approveRecruiter = async (recruiterId) => {
  const recruiter = await Recruiter.findById(recruiterId)

  if (!recruiter) {
    throw new ApiError(404, "Recruiter not found.")
  }

  if (recruiter.status === "approved") {
    throw new ApiError(400, "Recruiter is already approved.")
  }

  recruiter.status = "approved"
  recruiter.trustScore = TRUST_SCORE.AUTO_APPROVED   // 75
  await recruiter.save()

  // Notify recruiter
  await createNotification({
    recipientId: recruiter._id,
    recipientModel: "Recruiter",
    type: NOTIFICATION_TYPES.ACCOUNT_APPROVED,
    message: "Your recruiter account has been approved. You can now post jobs.",
    link: "/recruiter/dashboard",
  })

  const io = getIO();

io.to(recruiter._id.toString()).emit(
  "recruiter:status-updated",
  {
    recruiterId: recruiter._id,
    status: recruiter.status,
  }
);

  return { recruiter }
}

// ─────────────────────────────────────────────
// 4. REJECT RECRUITER
// ─────────────────────────────────────────────
export const rejectRecruiter = async (recruiterId, reason) => {
  if (!reason || reason.trim().length === 0) {
    throw new ApiError(400, "Rejection reason is required.")
  }

  const recruiter = await Recruiter.findById(recruiterId)

  if (!recruiter) {
    throw new ApiError(404, "Recruiter not found.")
  }

  if (recruiter.status === "rejected") {
    throw new ApiError(400, "Recruiter is already rejected.")
  }

  recruiter.status = "rejected"
  recruiter.rejectionReason = reason.trim()
  await recruiter.save()

  // Notify recruiter
  await createNotification({
    recipientId: recruiter._id,
    recipientModel: "Recruiter",
    type: NOTIFICATION_TYPES.ACCOUNT_REJECTED,
    message: `Your recruiter account was rejected. Reason: ${reason}`,
    link: "/auth/recruiter/signup",
  })

  return { recruiter }
}

// ─────────────────────────────────────────────
// 5. ADJUST TRUST SCORE
// ─────────────────────────────────────────────
export const adjustTrustScore = async (recruiterId, trustScore) => {
  if (trustScore === undefined || trustScore === null) {
    throw new ApiError(400, "Trust score is required.")
  }

  if (trustScore < 0 || trustScore > 100) {
    throw new ApiError(400, "Trust score must be between 0 and 100.")
  }

  const recruiter = await Recruiter.findByIdAndUpdate(
    recruiterId,
    { trustScore: Number(trustScore) },
    { new: true }
  )

  if (!recruiter) {
    throw new ApiError(404, "Recruiter not found.")
  }

  return { recruiter }
}

// ─────────────────────────────────────────────
// 6. SUSPEND RECRUITER
// ─────────────────────────────────────────────
export const suspendRecruiter = async (recruiterId) => {
  const recruiter = await Recruiter.findById(recruiterId)

  if (!recruiter) {
    throw new ApiError(404, "Recruiter not found.")
  }

  if (recruiter.status === "suspended") {
    throw new ApiError(400, "Recruiter is already suspended.")
  }

  recruiter.status = "suspended"
  await recruiter.save()

  // Pause all active jobs by this recruiter
  await Job.updateMany(
    { createdBy: recruiterId, status: JOB_STATUS.ACTIVE },
    { $set: { status: JOB_STATUS.PAUSED } }
  )

  return { recruiter }
}

// ─────────────────────────────────────────────
// 7. UNSUSPEND RECRUITER
// ─────────────────────────────────────────────
export const unsuspendRecruiter = async (recruiterId) => {
  const recruiter = await Recruiter.findById(recruiterId)

  if (!recruiter) {
    throw new ApiError(404, "Recruiter not found.")
  }

  if (recruiter.status !== "suspended") {
    throw new ApiError(400, "Recruiter is not suspended.")
  }

  recruiter.status = "approved"
  await recruiter.save()

  return { recruiter }
}

// ─────────────────────────────────────────────
// 8. GET ALL JOBS (Admin view)
// ─────────────────────────────────────────────
export const getAllJobsAdmin = async (filters) => {
  const { status, source, page = 1, limit = 20 } = filters

  const query = {}
  if (status) query.status = status
  if (source) query.source = source

  const skip = (Number(page) - 1) * Number(limit)

  const [jobs, total] = await Promise.all([
    Job.find(query)
      .populate("createdBy", "name email trustScore company")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Job.countDocuments(query),
  ])

  return {
    jobs,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit)),
    },
  }
}

// ─────────────────────────────────────────────
// 9. APPROVE JOB
// ─────────────────────────────────────────────
export const approveJob = async (jobId) => {
  const job = await Job.findById(jobId)

  if (!job) {
    throw new ApiError(404, "Job not found.")
  }

  if (job.status !== JOB_STATUS.PENDING) {
    throw new ApiError(400, "Only pending jobs can be approved.")
  }

  job.status = JOB_STATUS.ACTIVE
  await job.save()

  // Notify recruiter
  if (job.createdBy) {
    await createNotification({
      recipientId: job.createdBy,
      recipientModel: "Recruiter",
      type: NOTIFICATION_TYPES.JOB_APPROVED,
      message: `Your job "${job.title}" has been approved and is now live.`,
      link: `/recruiter/jobs`,
    })
  }

  return { job }
}

// ─────────────────────────────────────────────
// 10. REJECT JOB
// ─────────────────────────────────────────────
export const rejectJob = async (jobId, reason) => {
  if (!reason || reason.trim().length === 0) {
    throw new ApiError(400, "Rejection reason is required.")
  }

  const job = await Job.findById(jobId)

  if (!job) {
    throw new ApiError(404, "Job not found.")
  }

  if (job.status === JOB_STATUS.REJECTED) {
    throw new ApiError(400, "Job is already rejected.")
  }

  job.status = JOB_STATUS.REJECTED
  job.rejectionReason = reason.trim()
  await job.save()

  // Notify recruiter
  if (job.createdBy) {
    await createNotification({
      recipientId: job.createdBy,
      recipientModel: "Recruiter",
      type: NOTIFICATION_TYPES.JOB_REJECTED,
      message: `Your job "${job.title}" was rejected. Reason: ${reason}`,
      link: `/recruiter/jobs`,
    })
  }

  return { job }
}

// ─────────────────────────────────────────────
// 11. DELETE JOB (spam/fake)
// ─────────────────────────────────────────────
export const deleteJob = async (jobId) => {
  const job = await Job.findById(jobId)

  if (!job) {
    throw new ApiError(404, "Job not found.")
  }

  // Delete job and all its applications
  await Promise.all([
    Job.findByIdAndDelete(jobId),
    Application.deleteMany({ job: jobId }),
    Report.deleteMany({ job: jobId }),
  ])

  return { message: "Job and related data deleted successfully" }
}

// ─────────────────────────────────────────────
// 12. GET ALL USERS
// ─────────────────────────────────────────────
export const getAllUsers = async (filters) => {
  const { isBlocked, page = 1, limit = 20 } = filters

  const query = {}
  if (isBlocked !== undefined) {
    query.isBlocked = isBlocked === "true"
  }

  const skip = (Number(page) - 1) * Number(limit)

  const [users, total] = await Promise.all([
    User.find(query)
      .select("-refreshToken")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    User.countDocuments(query),
  ])

  return {
    users,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit)),
    },
  }
}

// ─────────────────────────────────────────────
// 13. BLOCK USER
// ─────────────────────────────────────────────
export const blockUser = async (userId) => {
  const user = await User.findById(userId)

  if (!user) {
    throw new ApiError(404, "User not found.")
  }

  if (user.isBlocked) {
    throw new ApiError(400, "User is already blocked.")
  }

  user.isBlocked = true

  // Clear refresh token — forces immediate logout
  user.refreshToken = undefined
  await user.save({ validateBeforeSave: false })

  return { user }
}

// ─────────────────────────────────────────────
// 14. UNBLOCK USER
// ─────────────────────────────────────────────
export const unblockUser = async (userId) => {
  const user = await User.findById(userId)

  if (!user) {
    throw new ApiError(404, "User not found.")
  }

  if (!user.isBlocked) {
    throw new ApiError(400, "User is not blocked.")
  }

  user.isBlocked = false
  await user.save({ validateBeforeSave: false })

  return { user }
}

// ─────────────────────────────────────────────
// 15. GET ALL REPORTS
// ─────────────────────────────────────────────
export const getAllReports = async (filters) => {
  const { page = 1, limit = 20 } = filters

  const skip = (Number(page) - 1) * Number(limit)

  const [reports, total] = await Promise.all([
    Report.find({ status: "pending" })
      .populate("reportedBy", "name email")
      .populate("job", "title company reportCount status")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Report.countDocuments({ status: "pending" }),
  ])

  return {
    reports,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit)),
    },
  }
}

// ─────────────────────────────────────────────
// 16. DISMISS REPORT
// ─────────────────────────────────────────────
export const dismissReport = async (reportId) => {
  const report = await Report.findById(reportId)

  if (!report) {
    throw new ApiError(404, "Report not found.")
  }

  if (report.status !== "pending") {
    throw new ApiError(400, "Report has already been actioned.")
  }

  report.status = "dismissed"
  await report.save()

  return { report }
}

// ─────────────────────────────────────────────
// 17. ACTION REPORT (delete job + warn/suspend)
// ─────────────────────────────────────────────
export const actionReport = async (reportId, action, note) => {
  const allowedActions = ["delete_and_warn", "delete_and_suspend"]

  if (!allowedActions.includes(action)) {
    throw new ApiError(
      400,
      "Invalid action. Use 'delete_and_warn' or 'delete_and_suspend'."
    )
  }

  const report = await Report.findById(reportId).populate(
    "job",
    "title createdBy"
  )

  if (!report) {
    throw new ApiError(404, "Report not found.")
  }

  if (report.status !== "pending") {
    throw new ApiError(400, "Report has already been actioned.")
  }

  const job = await Job.findById(report.job._id)

  if (!job) {
    throw new ApiError(404, "Job not found.")
  }

  const recruiterId = job.createdBy

  // Delete job and all related data
  await Promise.all([
    Job.findByIdAndDelete(job._id),
    Application.deleteMany({ job: job._id }),
    Report.updateMany(
      { job: job._id },
      { $set: { status: "actioned" } }
    ),
  ])

  // Warn or suspend recruiter
  if (recruiterId) {
    if (action === "delete_and_suspend") {
      await Recruiter.findByIdAndUpdate(recruiterId, {
        status: "suspended",
      })

      // Pause all their other active jobs
      await Job.updateMany(
        { createdBy: recruiterId, status: JOB_STATUS.ACTIVE },
        { $set: { status: JOB_STATUS.PAUSED } }
      )
    }

    // Reduce trust score on warn or suspend
    await Recruiter.findByIdAndUpdate(recruiterId, {
      $inc: { trustScore: -20 },
    })
  }

  return {
    message:
      action === "delete_and_suspend"
        ? "Job deleted and recruiter suspended"
        : "Job deleted and recruiter warned",
  }
}