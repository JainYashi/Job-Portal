import mongoose from "mongoose"

const externalTrackedSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
      required: true,
    },
    status: {
      type: String,
      enum: [
        "applied",
        "interview_scheduled",
        "offer_received",
        "rejected",
        "withdrawn",
      ],
      default: "applied",
    },
    jobSnapshot: {
      title: String,
      company: String,
      location: String,
    },
  },
  { timestamps: true }
)

externalTrackedSchema.index({ user: 1, job: 1 }, { unique: true })
externalTrackedSchema.index({ user: 1, status: 1 })

const ExternalTracked = mongoose.model("ExternalTracked", externalTrackedSchema)
export default ExternalTracked