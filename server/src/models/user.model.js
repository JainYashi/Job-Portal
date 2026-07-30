import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, select: false, default: null },
    role: { type: String, default: "user", immutable: true },
    isBlocked: { type: Boolean, default: false },
    provider: { type: String, default: "local" },
    providerId: { type: String, default: null },
    isEmailVerified: { type: Boolean, default: false },
    emailVerificationOtp: { type: String, select: false, default: null },
    emailVerificationOtpExpiresAt: { type: Date, default: null },
    profile: {
      bio: { type: String, default: "" },
      location: { type: String, default: "" },
      skills: [{ type: String }],
      resume: {
        url: { type: String, default: "" },
        publicId: { type: String, default: "" },
      },
      jobPreferences: {
        jobType: {
          type: [String],
          enum: ["remote", "hybrid", "onsite"],
          default: [],
        },
        expectedSalary: {
          min: { type: Number, default: 0 },
          max: { type: Number, default: 0 },
        },
      },
    },
    refreshToken: { type: String, select: false },
  },
  { timestamps: true },
);

// Hash password before saving
userSchema.pre("save", async function () {
  if (!this.isModified("password") || !this.password) return;
  this.password = await bcrypt.hash(this.password, 12);
});

// Method to compare passwords
userSchema.methods.isPasswordCorrect = async function (candidatePassword) {
  if (!candidatePassword || !this.password) return false;
  return await bcrypt.compare(candidatePassword, this.password);
};

// userSchema.index({ email: 1 })
userSchema.index({ "profile.skills": 1 });

const User = mongoose.model("User", userSchema);
export default User;
