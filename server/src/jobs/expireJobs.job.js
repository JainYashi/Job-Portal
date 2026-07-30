import cron from "node-cron"
import Job from "../models/job.model.js"

// ─────────────────────────────────────────────
// EXPIRE JOBS CRON
// Runs every hour
// Finds all jobs past their expiresAt date
// Sets their status to "expired"
// ─────────────────────────────────────────────

const expireJobs = async () => {
  try {
    const now = new Date()

    // Find and update all jobs that:
    // 1. Have expiresAt in the past
    // 2. Are NOT already expired, closed, or rejected
    const result = await Job.updateMany(
      {
        expiresAt: { $lt: now },
        status: {
          $nin: ["expired", "closed", "rejected", "draft"],
        },
      },
      {
        $set: { status: "expired" },
      }
    )

    if (result.modifiedCount > 0) {
      console.log(
        `✅ Expire job cron: ${result.modifiedCount} job(s) marked as expired`
      )
    }
  } catch (error) {
    console.error("❌ Expire job cron failed:", error.message)
  }
}

// ─────────────────────────────────────────────
// EXPORT STARTER FUNCTION
// Called from index.js on server startup
// ─────────────────────────────────────────────
export const startExpireJob = () => {
  // Cron syntax: "0 * * * *"
  // ┌─── minute (0)
  // │ ┌─── hour (every hour)
  // │ │ ┌─── day of month (every day)
  // │ │ │ ┌─── month (every month)
  // │ │ │ │ ┌─── day of week (every day)
  // 0 * * * *

  cron.schedule("0 * * * *", async () => {
    console.log("⏰ Running expire jobs cron...")
    await expireJobs()
  })

  console.log("✅ Expire jobs cron scheduled (runs every hour)")
}