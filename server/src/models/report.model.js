import mongoose from "mongoose"

const reportSchema = new mongoose.Schema(
  {
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
      required: true,
    },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    reason: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ["pending", "dismissed", "actioned"],
      default: "pending",
    },
  },
  { timestamps: true }
)

// One user can only report a job once
reportSchema.index({ job: 1, reportedBy: 1 }, { unique: true })

// Admin views pending reports
reportSchema.index({ status: 1, createdAt: -1 })

const Report = mongoose.model("Report", reportSchema)
export default Report