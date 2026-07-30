import mongoose from "mongoose"
import bcrypt from "bcryptjs"

const recruiterSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true, select: false },
    role: { type: String, default: "recruiter", immutable: true },
    company: {
      name: { type: String, required: true },
      website: { type: String, required: true },
      designation: { type: String, required: true },
      linkedin: { type: String, default: "" },
      idProof: {
        url: { type: String, default: "" },
        publicId: { type: String, default: "" },
      },
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "suspended"],
      default: "pending",
    },
    trustScore: { type: Number, default: 0, min: 0, max: 100 },
    autoApproved: { type: Boolean, default: false },
    rejectionReason: { type: String, default: "" },
    isEmailVerified: { type: Boolean, default: false },
    emailVerificationOtp: { type: String, select: false, default: null },
    emailVerificationOtpExpiresAt: { type: Date, default: null },
    refreshToken: { type: String, select: false },
  },
  { timestamps: true }
)

recruiterSchema.pre("save", async function () {
  if (!this.isModified("password")) return 
  this.password = await bcrypt.hash(this.password, 12)
})

recruiterSchema.methods.isPasswordCorrect = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password)
}

// recruiterSchema.index({ email: 1 })
recruiterSchema.index({ status: 1 })
recruiterSchema.index({ trustScore: 1 })

const Recruiter = mongoose.model("Recruiter", recruiterSchema)
export default Recruiter