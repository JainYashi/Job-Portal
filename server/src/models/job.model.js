import mongoose from "mongoose"

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    skillsRequired: [{ type: String }],
    location: { type: String, default: "Remote" },
    jobType: {
      type: String,
      enum: ["remote", "hybrid", "onsite"],
      required: true,
    },
    salaryRange: {
      min: { type: Number, default: 0 },
      max: { type: Number, default: 0 },
    },
    experienceRequired: { type: String, default: "" },
    source: {
      type: String,
      enum: ["portal", "aggregated"],
      required: true,
    },
    status: {
      type: String,
      enum: ["draft","pending","active","paused","rejected","closed","expired"],
      default: "pending",
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Recruiter",
      default: null,
    },
    applyUrl: { type: String, default: "" },
    applicationsCount: { type: Number, default: 0 },
    maxApplications: { type: Number, default: null },
    clickCount: { type: Number, default: 0 },
    expiresAt: { type: Date, required: true },
    lastFetchedAt: { type: Date, default: null },
    externalId: {
    type: String,
    default: null,    // only set for aggregated jobs
    index: true,      // used for upsert lookup
    },
    reportCount: { type: Number, default: 0 },
    rejectionReason: { type: String, default: "" },
  },
  { timestamps: true }
)

jobSchema.index({ status: 1 })
jobSchema.index({ source: 1 })
jobSchema.index({ skillsRequired: 1 })
jobSchema.index({ createdBy: 1 })
jobSchema.index({ expiresAt: 1 })
jobSchema.index({ status: 1, source: 1, skillsRequired: 1 })

const Job = mongoose.model("Job", jobSchema)
export default Job