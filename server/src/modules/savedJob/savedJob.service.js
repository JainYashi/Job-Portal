import SavedJob from "../../models/savedJob.model.js"
import Job from "../../models/job.model.js"
import ApiError from "../../utils/ApiError.js"

// ─────────────────────────────────────────────
// 1. SAVE A JOB
// ─────────────────────────────────────────────
export const saveJob = async (userId, jobId) => {
  // Check job exists
  const job = await Job.findById(jobId)
  if (!job) {
    throw new ApiError(404, "Job not found.")
  }

  // Check already saved
  const existing = await SavedJob.findOne({
    user: userId,
    job: jobId,
  })

  if (existing) {
    throw new ApiError(409, "Job already saved.")
  }

  const savedJob = await SavedJob.create({
    user: userId,
    job: jobId,
  })

  return { savedJob }
}

// ─────────────────────────────────────────────
// 2. UNSAVE A JOB
// ─────────────────────────────────────────────
export const unsaveJob = async (userId, jobId) => {
  const savedJob = await SavedJob.findOneAndDelete({
    user: userId,
    job: jobId,
  })

  if (!savedJob) {
    throw new ApiError(404, "Saved job not found.")
  }

  return { message: "Job removed from saved" }
}

// ─────────────────────────────────────────────
// 3. GET ALL SAVED JOBS
// ─────────────────────────────────────────────
export const getSavedJobs = async (userId, filters) => {
  const { page = 1, limit = 10 } = filters

  const skip = (Number(page) - 1) * Number(limit)

  const [savedJobs, total] = await Promise.all([
    SavedJob.find({ user: userId })
      .populate(
        "job",
        "title company location jobType source status expiresAt skillsRequired salaryRange createdAt"
      )
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    SavedJob.countDocuments({ user: userId }),
  ])

  // Filter out expired or deleted jobs from display
  // Job could have expired since it was saved
  const activeSavedJobs = savedJobs.filter(
    (saved) => saved.job && saved.job.status !== "expired"
  )

  return {
    savedJobs: activeSavedJobs,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit)),
    },
  }
}

// ─────────────────────────────────────────────
// 4. CHECK IF JOB IS SAVED (used in job detail)
// ─────────────────────────────────────────────
export const isJobSaved = async (userId, jobId) => {
  const saved = await SavedJob.findOne({
    user: userId,
    job: jobId,
  })

  return { isSaved: !!saved }
}