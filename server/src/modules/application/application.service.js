import Application from "../../models/application.model.js"
import ExternalTracked from "../../models/externalTracked.model.js"
import Job from "../../models/job.model.js"
import User from "../../models/user.model.js"
import Notification from "../../models/notification.model.js"
import ApiError from "../../utils/ApiError.js"
import { APP_STATUS, JOB_STATUS, NOTIFICATION_TYPES } from "../../../../shared/constants.js"
import { createNotification } from "../notification/notification.service.js"
import { getIO } from "../../socket/socket.js"
// ─────────────────────────────────────────────
// 1. APPLY TO JOB (Candidate)
// ─────────────────────────────────────────────
export const applyToJob = async (candidateId, jobId, applicationData) => {
  const { coverLetter, resumeFile } = applicationData

  // Check job exists and is active
  const job = await Job.findById(jobId)
  if (!job) {
    throw new ApiError(404, "Job not found.")
  }

  if (job.status !== JOB_STATUS.ACTIVE) {
    throw new ApiError(400, "This job is no longer accepting applications.")
  }

  if (job.source !== "portal") {
    throw new ApiError(
      403,
      "External jobs cannot be applied to through this portal."
    )
  }

  // Check expiry
  if (new Date() > new Date(job.expiresAt)) {
    throw new ApiError(400, "This job posting has expired.")
  }

  // Check max applications cap
  if (job.maxApplications && job.applicationsCount >= job.maxApplications) {
    throw new ApiError(409, "This job is no longer accepting applications.")
  }

  // Check duplicate application
  const existingApplication = await Application.findOne({
    job: jobId,
    candidate: candidateId,
  })
  if (existingApplication) {
    throw new ApiError(409, "You have already applied to this job.")
  }

  // Determine which resume to use
  // Per-application upload takes priority over profile default
  let resumeUrl = ""
  let resumePublicId = ""

  if (resumeFile) {
    // Candidate uploaded a resume specifically for this application
    resumeUrl = resumeFile.path
    resumePublicId = resumeFile.filename
  } else {
    // Use profile default resume
    const candidate = await User.findById(candidateId)
    if (!candidate?.profile?.resume?.url) {
      throw new ApiError(
        400,
        "No resume found. Please upload a resume in your profile first."
      )
    }
    resumeUrl = candidate.profile.resume.url
    resumePublicId = candidate.profile.resume.publicId
  }

  // Create application
  const application = await Application.create({
    job: jobId,
    candidate: candidateId,
    resume: {
      url: resumeUrl,
      publicId: resumePublicId,
    },
    coverLetter: coverLetter || "",
    statusHistory: [
      {
        status: APP_STATUS.APPLIED,
        changedAt: new Date(),
        changedBy: "candidate",
      },
    ],
  })

  // Increment job applications count
  await Job.findByIdAndUpdate(jobId, {
    $inc: { applicationsCount: 1 },
  })

  // Notify recruiter in real-time
const io = getIO();

io.to(job.createdBy.toString()).emit("job:application-count-updated", {
  jobId: job._id.toString(),
});
io.to("admin").emit("admin:application-created", {
  applicationId: application._id.toString(),
});

  // Notify recruiter — new application received
  await createNotification({
    recipientId: job.createdBy,
    recipientModel: "Recruiter",
    type: NOTIFICATION_TYPES.NEW_APPLICATION,
    message: `New application received for "${job.title}"`,
    link: `/recruiter/jobs/${jobId}/applications`,
  })

  return { application }
}

// ─────────────────────────────────────────────
// 2. GET MY APPLICATIONS (Candidate dashboard)
// ─────────────────────────────────────────────
export const getMyApplications = async (candidateId, filters) => {
  const { status, page = 1, limit = 10 } = filters

  const query = { candidate: candidateId }
  if (status) query.status = status

  const skip = (Number(page) - 1) * Number(limit)

  const [applications, total] = await Promise.all([
    Application.find(query)
      .populate("job", "title company location jobType source status expiresAt")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Application.countDocuments(query),
  ])

  // Build stats for dashboard
  const stats = await Application.aggregate([
    { $match: { candidate: candidateId } },
    { $group: { _id: "$status", count: { $sum: 1 } } },
  ])

  // Convert stats array to object
  const statsObj = {
    total: 0,
    applied: 0,
    under_review: 0,
    shortlisted: 0,
    interview_scheduled: 0,
    offered: 0,
    rejected: 0,
    withdrawn: 0,
  }

  stats.forEach(({ _id, count }) => {
    statsObj[_id] = count
    statsObj.total += count
  })

  return {
    applications,
    stats: statsObj,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit)),
    },
  }
}

// ─────────────────────────────────────────────
// 3. WITHDRAW APPLICATION (Candidate)
// ─────────────────────────────────────────────
export const withdrawApplication = async (applicationId, candidateId) => {
  const application = await Application.findById(applicationId).populate(
    "job",
    "title createdBy"
  )

  if (!application) {
    throw new ApiError(404, "Application not found.")
  }

  // Ownership check
  if (application.candidate.toString() !== candidateId.toString()) {
    throw new ApiError(403, "You can only withdraw your own applications.")
  }

  // Cannot withdraw already closed applications
  if (
    [APP_STATUS.WITHDRAWN, APP_STATUS.REJECTED, APP_STATUS.OFFERED].includes(
      application.status
    )
  ) {
    throw new ApiError(
      400,
      `Cannot withdraw an application with status "${application.status}".`
    )
  }

  const previousStatus = application.status

  // Update status
  application.status = APP_STATUS.WITHDRAWN
  application.statusHistory.push({
    status: APP_STATUS.WITHDRAWN,
    changedAt: new Date(),
    changedBy: "candidate",
  })

  await application.save()

  // Decrement job applications count
  await Job.findByIdAndUpdate(application.job._id, {
    $inc: { applicationsCount: -1 },
  })

  const io = getIO();

io.to(application.job.createdBy.toString()).emit(
  "job:application-count-updated",
  {
    jobId: application.job._id.toString(),
  }
);
io.to("admin").emit("admin:application-withdrawn", {
  applicationId: application._id.toString(),
});

  // Notify recruiter
  await createNotification({
    recipientId: application.job.createdBy,
    recipientModel: "Recruiter",
    type: NOTIFICATION_TYPES.CANDIDATE_WITHDREW,
    message: `A candidate withdrew their application for "${application.job.title}"`,
    link: `/recruiter/jobs/${application.job._id}/applications`,
  })

  return { application }
}

// ─────────────────────────────────────────────
// 4. GET JOB APPLICATIONS (Recruiter)
// ─────────────────────────────────────────────
export const getJobApplications = async (jobId, recruiterId, filters) => {
  const { status, page = 1, limit = 20 } = filters

  // Verify job belongs to recruiter
  const job = await Job.findById(jobId)
  if (!job) {
    throw new ApiError(404, "Job not found.")
  }

  if (job.createdBy.toString() !== recruiterId.toString()) {
    throw new ApiError(403, "You can only view applications for your own jobs.")
  }

  const query = { job: jobId }
  if (status) query.status = status

  const skip = (Number(page) - 1) * Number(limit)

  const [applications, total] = await Promise.all([
    Application.find(query)
      .populate(
        "candidate",
        "name email profile.location profile.skills profile.bio profile.resume"
      )
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Application.countDocuments(query),
  ])

  // Stats per status for this job
  const stats = await Application.aggregate([
    { $match: { job: job._id } },
    { $group: { _id: "$status", count: { $sum: 1 } } },
  ])

  const statsObj = {
    total: 0,
    applied: 0,
    under_review: 0,
    shortlisted: 0,
    interview_scheduled: 0,
    offered: 0,
    rejected: 0,
    withdrawn: 0,
  }

  stats.forEach(({ _id, count }) => {
    statsObj[_id] = count
    statsObj.total += count
  })

  return {
    applications,
    stats: statsObj,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit)),
    },
  }
}

// ─────────────────────────────────────────────
// 5. UPDATE APPLICATION STATUS (Recruiter)
// ─────────────────────────────────────────────
export const updateApplicationStatus = async (
  applicationId,
  recruiterId,
  newStatus
) => {
  const application = await Application.findById(applicationId).populate(
    "job",
    "title createdBy"
  )

  if (!application) {
    throw new ApiError(404, "Application not found.")
  }

  // Verify recruiter owns the job
  if (application.job.createdBy.toString() !== recruiterId.toString()) {
    throw new ApiError(
      403,
      "You can only update applications for your own jobs."
    )
  }

  // Cannot update withdrawn applications
  if (application.status === APP_STATUS.WITHDRAWN) {
    throw new ApiError(400, "Cannot update a withdrawn application.")
  }

  // Validate new status
  const recruiterAllowedStatuses = [
    APP_STATUS.UNDER_REVIEW,
    APP_STATUS.SHORTLISTED,
    APP_STATUS.INTERVIEW,
    APP_STATUS.OFFERED,
    APP_STATUS.REJECTED,
  ]

  if (!recruiterAllowedStatuses.includes(newStatus)) {
    throw new ApiError(400, `Invalid status: "${newStatus}".`)
  }

  const previousStatus = application.status

  // Update status + add to history
  application.status = newStatus
  application.statusHistory.push({
    status: newStatus,
    changedAt: new Date(),
    changedBy: "recruiter",
  })

  // Mark as viewed when recruiter interacts
  if (!application.isViewedByRecruiter) {
    application.isViewedByRecruiter = true
  }

  await application.save()

  const io = getIO();

io.to(application.candidate.toString()).emit(
  "application:status-updated",
  {
    applicationId: application._id,
    status: newStatus,
  }
);

// Admin
io.to("admin").emit("admin:application-status-updated", {
  applicationId: application._id.toString(),
  previousStatus,
  newStatus,
});

  // Notify candidate — status changed
  await createNotification({
    recipientId: application.candidate,
    recipientModel: "User",
    type: NOTIFICATION_TYPES.STATUS_UPDATE,
    message: `Your application for "${application.job.title}" has been updated to "${newStatus.replace(/_/g, " ")}"`,
    link: `/applications`,
  })

  return { application }
}

// ─────────────────────────────────────────────
// 6. MARK APPLICATION AS VIEWED (Recruiter)
// ─────────────────────────────────────────────
export const markApplicationViewed = async (applicationId, recruiterId) => {
  const application = await Application.findById(applicationId).populate(
    "job",
    "title createdBy"
  )

  if (!application) {
    throw new ApiError(404, "Application not found.")
  }

  if (application.job.createdBy.toString() !== recruiterId.toString()) {
    throw new ApiError(403, "Access denied.")
  }

  // Only notify once — first time viewed
  if (!application.isViewedByRecruiter) {
    application.isViewedByRecruiter = true
    await application.save()

    // Notify candidate
    await createNotification({
      recipientId: application.candidate,
      recipientModel: "User",
      type: NOTIFICATION_TYPES.APP_VIEWED,
      message: `A recruiter viewed your application for "${application.job.title}"`,
      link: `/applications`,
    })
  }

  return { application }
}

// ─────────────────────────────────────────────
// 7. TRACK EXTERNAL JOB (Candidate)
// ─────────────────────────────────────────────
export const trackExternalJob = async (candidateId, jobId) => {
  const job = await Job.findById(jobId)

  if (!job) {
    throw new ApiError(404, "Job not found.")
  }

  if (job.source !== "aggregated") {
    throw new ApiError(
      403,
      "Only external jobs can be tracked this way."
    )
  }

  // Check duplicate tracking
  const existing = await ExternalTracked.findOne({
    user: candidateId,
    job: jobId,
  })

  if (existing) {
    throw new ApiError(409, "You are already tracking this job.")
  }

  // Increment click count on job
  await Job.findByIdAndUpdate(jobId, {
    $inc: { clickCount: 1 },
  })

  // Store snapshot of job details
  // In case job expires — still shows in dashboard
  const tracked = await ExternalTracked.create({
    user: candidateId,
    job: jobId,
    status: "applied",
    jobSnapshot: {
      title: job.title,
      company: job.company,
      location: job.location,
    },
  })

  return { tracked }
}

// ─────────────────────────────────────────────
// 8. UPDATE TRACKED JOB STATUS (Candidate)
// ─────────────────────────────────────────────
export const updateTrackedJob = async (trackedId, candidateId, newStatus) => {
  const tracked = await ExternalTracked.findById(trackedId)

  if (!tracked) {
    throw new ApiError(404, "Tracked job not found.")
  }

  // Ownership check
  if (tracked.user.toString() !== candidateId.toString()) {
    throw new ApiError(403, "You can only update your own tracked jobs.")
  }

  const allowedStatuses = [
    "applied",
    "interview_scheduled",
    "offer_received",
    "rejected",
    "withdrawn",
  ]

  if (!allowedStatuses.includes(newStatus)) {
    throw new ApiError(400, `Invalid status: "${newStatus}".`)
  }

  tracked.status = newStatus
  await tracked.save()

  return { tracked }
}

// ─────────────────────────────────────────────
// 9. GET MY TRACKED JOBS (Candidate dashboard)
// ─────────────────────────────────────────────
export const getTrackedJobs = async (candidateId) => {
  const tracked = await ExternalTracked.find({ user: candidateId })
    .populate("job", "title company location status applyUrl")
    .sort({ createdAt: -1 })

  // Build stats
  const statsObj = {
    total: tracked.length,
    applied: 0,
    interview_scheduled: 0,
    offer_received: 0,
    rejected: 0,
    withdrawn: 0,
  }

  tracked.forEach(({ status }) => {
    if (statsObj[status] !== undefined) statsObj[status]++
  })

  return { tracked, stats: statsObj }
}