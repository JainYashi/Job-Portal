import mongoose from "mongoose"

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      refPath: "recipientModel",
      required: true,
    },
    recipientModel: {
      type: String,
      enum: ["User", "Recruiter"],
      required: true,
    },
    type: {
      type: String,
      enum: [
        "status_update",
        "app_viewed",
        "new_job_digest",
        "job_expiry",
        "new_application",
        "candidate_withdrew",
        "job_approved",
        "job_rejected",
        "account_approved",
        "account_rejected",
      ],
      required: true,
    },
    message: { type: String, required: true },
    link: { type: String, default: "" },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
)

notificationSchema.index({ recipient: 1, read: 1, createdAt: -1 })

const Notification = mongoose.model("Notification", notificationSchema)
export default Notification