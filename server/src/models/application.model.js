import mongoose from "mongoose"

const applicationSchema = new mongoose.Schema(
  {
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
      required: true,
    },
    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: [
        "applied",
        "under_review",
        "shortlisted",
        "interview_scheduled",
        "offered",
        "rejected",
        "withdrawn",
      ],
      default: "applied",
    },
    resume: {
      url: { type: String, required: true },
      publicId: { type: String, default: "" },
    },
    coverLetter: { type: String, default: "" },
    statusHistory: [
      {
        status: { type: String },
        changedAt: { type: Date, default: Date.now },
        changedBy: { type: String }, // "recruiter" | "candidate" | "system"
      },
    ],
    isViewedByRecruiter: { type: Boolean, default: false },
  },
  { timestamps: true }
)

// Prevent duplicate applications
applicationSchema.index({ job: 1, candidate: 1 }, { unique: true })
applicationSchema.index({ candidate: 1, status: 1 })
applicationSchema.index({ job: 1, status: 1 })

const Application = mongoose.model("Application", applicationSchema)
export default Application