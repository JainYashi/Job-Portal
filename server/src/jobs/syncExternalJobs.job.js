import cron from "node-cron"
import axios from "axios"
import Job from "../models/job.model.js"
import { normalizeRemoteOKJob } from "../utils/normalizeJob.js"
import { isReadableEnglish } from "../utils/jobValidation.js"

// ─────────────────────────────────────────────
// FETCH FROM REMOTEOK API
// No API key needed
// Returns array of remote job listings
// ─────────────────────────────────────────────
const fetchRemoteOKJobs = async () => {
  const response = await axios.get("https://remoteok.com/api", {
    headers: {
      // RemoteOK blocks requests without a User-Agent header
      "User-Agent": "JobPortal/1.0 (portfolio project)",
      "Accept": "application/json",
    },
    timeout: 15000,                   // 15 second timeout
  })

  // First item in array is metadata object — skip it
  // Rest are actual job listings
  const allItems = response.data
  const jobs = allItems.slice(1)

  return jobs
}

// ─────────────────────────────────────────────
// SYNC LOGIC
// Fetch → Normalize → Upsert into MongoDB
// ─────────────────────────────────────────────
const syncExternalJobs = async () => {
  console.log("🔄 Starting external job sync from RemoteOK...")

  try {
    const rawJobs = await fetchRemoteOKJobs()

    if (!rawJobs.length) {
      console.log("⚠️  No jobs returned from RemoteOK")
      return
    }

    console.log(`📥 Fetched ${rawJobs.length} jobs from RemoteOK`)

    let inserted = 0
    let updated = 0
    let failed = 0
    let skipped = 0

    for (const rawJob of rawJobs) {
      try {
        // Skip if no ID — can't upsert without unique key
        if (!rawJob.id) {
          skipped++
          continue
        }

        // Skip if no title or company
        if (!rawJob.position || !rawJob.company) {
          skipped++
          continue
        }

        const normalized = normalizeRemoteOKJob(rawJob)

        if (!isReadableEnglish(normalized.title)) {
  skipped++;
   console.log(`Skipped job ${rawJob.id}: invalid title`);
  continue;
}

if (!isReadableEnglish(normalized.company)) {
  skipped++;
  console.log(`Skipped job ${rawJob.id}: invalid company`);
  continue;
}

if (!isReadableEnglish(normalized.description.slice(0, 500))) {
  skipped++;
  console.log(`Skipped job ${rawJob.id}: invalid description`);
  continue;
}

const corruption =
  normalized.description.match(
    /(Ã|Â|â€|â€™|â€œ|â€|å|æ|ð|ï|�)/g
  ) || [];

if (corruption.length > 3) {
  skipped++;
  continue;
}

        // Upsert — update if exists (same externalId), insert if new
        // This prevents duplicates on every sync run
        const existingJob = await Job.findOne({
          externalId: normalized.externalId,
        })

        if (existingJob) {
          // Update existing job — refresh expiry and lastFetchedAt
          await Job.findOneAndUpdate(
            { externalId: normalized.externalId },
            {
              $set: {
                lastFetchedAt: new Date(),
                expiresAt: normalized.expiresAt,
                // Update these in case they changed
                title: normalized.title,
                description: normalized.description,
                skillsRequired: normalized.skillsRequired,
                applyUrl: normalized.applyUrl,
              },
            }
          )
          updated++
        } else {
          // Insert new job
          await Job.create(normalized)
          inserted++
        }
      } catch (jobError) {
        // Skip individual failures
        // Don't let one bad job crash the whole sync
        failed++
        console.error(
          `❌ Failed to process job: ${rawJob.position}`,
          jobError.message
        )
      }
    }

    console.log(
      `✅ Sync complete — Inserted: ${inserted}, Updated: ${updated}, Skipped: ${skipped}, Failed: ${failed}`
    )
  } catch (error) {
    // RemoteOK API down or rate limited
    console.error("❌ External job sync failed:", error.message)
  }
}

// ─────────────────────────────────────────────
// EXPORT STARTER FUNCTION
// Called from index.js on server startup
// ─────────────────────────────────────────────
export const startSyncJob = () => {
  // Runs every 6 hours
  cron.schedule("0 */6 * * *", async () => {
    console.log("⏰ Running external job sync cron...")
    await syncExternalJobs()
  })

  // Run once immediately on server start
  // So you have data right away
  syncExternalJobs()

  console.log(
    "✅ External job sync cron scheduled (runs every 6 hours)"
  )
}