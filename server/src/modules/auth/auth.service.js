import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../../models/user.model.js";
import Recruiter from "../../models/recruiter.model.js";
import { generateTokenPair } from "../../utils/generateTokens.js";
import { runAutoApproval } from "../../utils/autoApproval.js";
import ApiError from "../../utils/ApiError.js";
import { ENV } from "../../config/env.js";
import { isValidEmail } from "../../../../shared/regex.js";
import { sendEmail } from "../../utils/mailer.js";
import { generateOtp, hashOtp, getOtpExpiryDate } from "../../utils/otp.js";
import { getIO } from "../../socket/socket.js";

// Reuse Admin model safely
const Admin =
  mongoose.models.Admin ||
  mongoose.model(
    "Admin",
    new mongoose.Schema({
      name: String,
      email: { type: String, unique: true },
      password: { type: String, select: false },
      role: { type: String, default: "admin" },
      refreshToken: { type: String, select: false },
    }),
  );

// ── Cookie options ──
// Used when setting and clearing the refresh token cookie
const cookieOptions = {
  httpOnly: true, // JS cannot access this cookie
  secure: ENV.NODE_ENV === "production", // HTTPS only in prod
  sameSite: "strict", // prevents CSRF attacks
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
};

// ─────────────────────────────────────────────
// 1. CANDIDATE SIGNUP
// ─────────────────────────────────────────────
export const candidateSignup = async ({ name, email, password }) => {
  // Validate required fields
  if (!name || !email || !password) {
    throw new ApiError(400, "Name, email, and password are required.");
  }

  if (password.length < 8) {
    throw new ApiError(400, "Password must be at least 8 characters.");
  }

  if (!isValidEmail(email)) {
    throw new ApiError(400, "Please enter a valid email address.");
  }

  // Check if email already exists in User or Recruiter collection
  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    throw new ApiError(409, "Email already registered.");
  }

  const existingRecruiter = await Recruiter.findOne({
    email: email.toLowerCase(),
  });
  if (existingRecruiter) {
    throw new ApiError(409, "Email already registered as a recruiter.");
  }
  const otp = generateOtp();
  const otpHash = hashOtp(otp);
  const otpExpiresAt = getOtpExpiryDate(10);

  // Create user — password hashing handled by pre-save hook in model
  const user = await User.create({
    name: name.trim(),
    email: email.toLowerCase().trim(),
    password,
    isEmailVerified: false,
    emailVerificationOtp: otpHash,
    emailVerificationOtpExpiresAt: otpExpiresAt,
  });
  const io = getIO();

io.to("admin").emit("admin:user-created", {
  userId: user._id,
});

  try {
    await sendEmail({
      to: user.email,
      subject: "Verify your email for JobPortal",
      html: `<p>Your verification code is <b>${otp}</b>.</p><p>It expires in 10 minutes.</p>`,
      text: `Your verification code is ${otp}. It expires in 10 minutes.`,
    });
  } catch (error) {
    console.error("Failed to send OTP email", error);
  }

  // Return user without sensitive fields
  const safeUser = await User.findById(user._id);

  return { user: safeUser, requiresVerification: true };
};

// ─────────────────────────────────────────────
// 2. CANDIDATE LOGIN
// ─────────────────────────────────────────────
export const verifyEmailOtp = async ({ email, otp, role }) => {
  if (!email || !otp) {
    throw new ApiError(400, "Email and OTP are required.");
  }

  const Model = role === "recruiter" ? Recruiter : User;
  const account = await Model.findOne({ email: email.toLowerCase() }).select(
    "+emailVerificationOtp +emailVerificationOtpExpiresAt",
  );

  if (!account) {
    throw new ApiError(404, "Account not found.");
  }

  if (account.isEmailVerified) {
    return { success: true, message: "Email already verified." };
  }

  if (!account.emailVerificationOtp || !account.emailVerificationOtpExpiresAt) {
    throw new ApiError(
      400,
      "No verification code found. Please request a new one.",
    );
  }

  if (new Date(account.emailVerificationOtpExpiresAt) < new Date()) {
    throw new ApiError(
      400,
      "Verification code has expired. Please request a new one.",
    );
  }

  const enteredOtpHash = hashOtp(otp);
  if (account.emailVerificationOtp !== enteredOtpHash) {
    throw new ApiError(400, "Invalid verification code.");
  }

  account.isEmailVerified = true;
  account.emailVerificationOtp = null;
  account.emailVerificationOtpExpiresAt = null;
  await account.save({ validateBeforeSave: false });
  // --------------------
// Candidate
// --------------------
if (role === "user") {
  const { accessToken, refreshToken } = generateTokenPair(account);

  account.refreshToken = refreshToken;
  await account.save({ validateBeforeSave: false });

  const safeUser = await User.findById(account._id);

  return {
    success: true,
    message: "Email verified successfully.",
    autoLogin: true,
    accessToken,
    refreshToken,
    user: safeUser,
  };
}

// --------------------
// Recruiter
// --------------------
if (account.status === "approved") {
  const { accessToken, refreshToken } = generateTokenPair(account);

  account.refreshToken = refreshToken;
  await account.save({ validateBeforeSave: false });

  const safeRecruiter = await Recruiter.findById(account._id);

  return {
    success: true,
    message: "Email verified successfully.",
    autoLogin: true,
    accessToken,
    refreshToken,
    recruiter: safeRecruiter,
  };
}

// Pending / Rejected / Suspended
return {
  success: true,
  autoLogin: false,
  recruiter: await Recruiter.findById(account._id),
  message:
    "Email verified successfully. Your application is under review.",
};

  // return { success: true, message: "Email verified successfully." };
};

export const resendEmailVerificationOtp = async ({ email, role }) => {
  if (!email) {
    throw new ApiError(400, "Email is required.");
  }

  const Model = role === "recruiter" ? Recruiter : User;
  const account = await Model.findOne({ email: email.toLowerCase() });

  if (!account) {
    throw new ApiError(404, "Account not found.");
  }

  if (account.isEmailVerified) {
    return { success: true, message: "Email already verified." };
  }

  const otp = generateOtp();
  const otpHash = hashOtp(otp);
  const otpExpiresAt = getOtpExpiryDate(10);

  account.emailVerificationOtp = otpHash;
  account.emailVerificationOtpExpiresAt = otpExpiresAt;
  await account.save({ validateBeforeSave: false });

  try {
    await sendEmail({
      to: account.email,
      subject: "Verify your email for JobPortal",
      html: `<p>Your new verification code is <b>${otp}</b>.</p><p>It expires in 10 minutes.</p>`,
      text: `Your new verification code is ${otp}. It expires in 10 minutes.`,
    });
  } catch (error) {
    console.error("Failed to resend OTP email", error);
  }

  return { success: true, message: "Verification code resent successfully." };
};

export const candidateLogin = async ({ email, password }) => {
  if (!email || !password) {
    throw new ApiError(400, "Email and password are required.");
  }

  // Find user — explicitly select password (select: false in schema)
  const user = await User.findOne({ email: email.toLowerCase() }).select(
    "+password +refreshToken",
  );

  if (!user) {
    throw new ApiError(401, "Invalid credentials.");
  }
  if (!user.isEmailVerified) {
    throw new ApiError(
        403,
        "Please verify your email before logging in."
    );
}

  if (user.isBlocked) {
    throw new ApiError(403, "Your account has been blocked. Contact support.");
  }

  // Verify password
  const isPasswordValid = await user.isPasswordCorrect(password);
  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid credentials.");
  }

  // Generate new tokens on every login
  const { accessToken, refreshToken } = generateTokenPair(user);

  // Update refresh token in DB
  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  // Return user without sensitive fields
  const safeUser = await User.findById(user._id);

  return { user: safeUser, accessToken, refreshToken };
};

// ─────────────────────────────────────────────
// 3. RECRUITER SIGNUP
// ─────────────────────────────────────────────
export const recruiterSignup = async ({
  name,
  email,
  password,
  companyName,
  companyWebsite,
  designation,
  linkedin,
  idProofFile, // comes from req.file (multer)
}) => {
  // Validate required fields
  if (
    !name ||
    !email ||
    !password ||
    !companyName ||
    !companyWebsite ||
    !designation
  ) {
    throw new ApiError(400, "All required fields must be filled.");
  }

  if (password.length < 8) {
    throw new ApiError(400, "Password must be at least 8 characters.");
  }

  if (!isValidEmail(email)) {
    throw new ApiError(400, "Please enter a valid email address.");
  }

  // Check email not already registered
  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    throw new ApiError(409, "Email already registered as a candidate.");
  }

  const existingRecruiter = await Recruiter.findOne({
    email: email.toLowerCase(),
  });
  if (existingRecruiter) {
    throw new ApiError(409, "Email already registered.");
  }

  // Run auto approval logic
  // This does: public email check + domain match + MX record + website ping
  const approval = await runAutoApproval(email, companyWebsite);

  const otp = generateOtp();
  const otpHash = hashOtp(otp);
  const otpExpiresAt = getOtpExpiryDate(10);

  // Build recruiter object
  const recruiterData = {
    name: name.trim(),
    email: email.toLowerCase().trim(),
    password,
    isEmailVerified: false,
    emailVerificationOtp: otpHash,
    emailVerificationOtpExpiresAt: otpExpiresAt,
    company: {
      name: companyName.trim(),
      website: companyWebsite.trim(),
      designation: designation.trim(),
      linkedin: linkedin || "",
      idProof: {
        url: idProofFile?.path || "",
        publicId: idProofFile?.filename || "",
      },
    },
    status: approval.approved ? "approved" : "pending",
    trustScore: approval.trustScore,
    autoApproved: approval.approved,
  };
  const recruiter = await Recruiter.create(recruiterData);
  console.log("✅ Recruiter created:", recruiter._id);
  const io = getIO();
console.log("✅ Emitting admin:recruiter-created");
io.to("admin").emit("admin:recruiter-created", {
  recruiterId: recruiter._id,
  status: recruiter.status,
});
console.log("✅ Event emitted");
  try {
    await sendEmail({
      to: recruiter.email,
      subject: "Verify your email for JobPortal",
      html: `<p>Your verification code is <b>${otp}</b>.</p><p>It expires in 10 minutes.</p>`,
      text: `Your verification code is ${otp}. It expires in 10 minutes.`,
    });
  } catch (error) {
    console.error("Failed to send recruiter OTP email", error);
  }

  const safeRecruiter = await Recruiter.findById(recruiter._id);

  return {
    recruiter: safeRecruiter,
    requiresVerification: true,
    autoApproved: approval.approved,
    approvalReason: approval.reason,
  };
};

// ─────────────────────────────────────────────
// 4. RECRUITER LOGIN
// ─────────────────────────────────────────────
export const recruiterLogin = async ({ email, password }) => {
  if (!email || !password) {
    throw new ApiError(400, "Email and password are required.");
  }

  const recruiter = await Recruiter.findOne({
    email: email.toLowerCase(),
  }).select("+password +refreshToken");

  if (!recruiter) {
    throw new ApiError(401, "Invalid credentials.");
  }
  if (!recruiter.isEmailVerified) {
    throw new ApiError(
        403,
        "Please verify your email before logging in."
    );
}

  // Status checks before password verification
  // (gives specific error messages per status)
  if (recruiter.status === "pending") {
    throw new ApiError(
      403,
      "Your application is still under review. You will be notified once approved.",
    );
  }

  if (recruiter.status === "rejected") {
    throw new ApiError(
      403,
      `Your account was rejected. Reason: ${recruiter.rejectionReason || "Contact support."}`,
    );
  }

  if (recruiter.status === "suspended") {
    throw new ApiError(
      403,
      "Your account has been suspended. Contact support.",
    );
  }

  const isPasswordValid = await recruiter.isPasswordCorrect(password);
  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid credentials.");
  }

  const { accessToken, refreshToken } = generateTokenPair(recruiter);

  recruiter.refreshToken = refreshToken;
  await recruiter.save({ validateBeforeSave: false });

  const safeRecruiter = await Recruiter.findById(recruiter._id);

  return { recruiter: safeRecruiter, accessToken, refreshToken };
};

// ─────────────────────────────────────────────
// 5. ADMIN LOGIN
// ─────────────────────────────────────────────
export const adminLogin = async ({ email, password }) => {
  if (!email || !password) {
    throw new ApiError(400, "Email and password are required.");
  }

  // Select password explicitly (select: false in schema)
  const admin = await Admin.findOne({
    email: email.toLowerCase(),
  }).select("+password");

  if (!admin) {
    throw new ApiError(401, "Invalid credentials.");
  }

  const isPasswordValid = await bcrypt.compare(password, admin.password);
  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid credentials.");
  }

  const { accessToken, refreshToken } = generateTokenPair(admin);

  admin.refreshToken = refreshToken;
  await admin.save({ validateBeforeSave: false });

  const safeAdmin = {
    _id: admin._id,
    name: admin.name,
    email: admin.email,
    role: admin.role,
  };

  return { admin: safeAdmin, accessToken, refreshToken };
};

// ─────────────────────────────────────────────
// 6. REFRESH ACCESS TOKEN
// ─────────────────────────────────────────────
export const refreshAccessToken = async (incomingRefreshToken) => {
  if (!incomingRefreshToken) {
    throw new ApiError(401, "Refresh token missing. Please login again.");
  }

  // Verify the refresh token
  let decoded;
  try {
    decoded = jwt.verify(incomingRefreshToken, ENV.REFRESH_TOKEN_SECRET);
  } catch {
    throw new ApiError(
      401,
      "Invalid or expired refresh token. Please login again.",
    );
  }

  const { _id, role } = decoded;

  // Find user and verify stored refresh token matches
  let currentUser;
  let userPayload;

  if (role === "user") {
    currentUser = await User.findById(_id).select("+refreshToken");
    if (!currentUser) {
      throw new ApiError(401, "User not found. Please login again.");
    }
    userPayload = await User.findById(currentUser._id).select(
      "-password -refreshToken",
    );
  } else if (role === "recruiter") {
    currentUser = await Recruiter.findById(_id).select("+refreshToken");
    if (!currentUser) {
      throw new ApiError(401, "Recruiter not found. Please login again.");
    }
    userPayload = await Recruiter.findById(currentUser._id).select(
      "-password -refreshToken",
    );
  } else if (role === "admin") {
    currentUser = await Admin.findById(_id).select("+refreshToken");
    if (!currentUser) {
      throw new ApiError(401, "Admin not found. Please login again.");
    }
    userPayload = {
      _id: currentUser._id,
      name: currentUser.name,
      email: currentUser.email,
      role: currentUser.role,
    };
  } else {
    throw new ApiError(401, "Invalid token role.");
  }

  // Extra security — compare incoming token with stored token
  // This detects token theft:
  // If someone steals refresh token and uses it,
  // the real user's next refresh will fail → forced re-login
  if (currentUser.refreshToken !== incomingRefreshToken) {
    throw new ApiError(401, "Refresh token mismatch. Please login again.");
  }

  // Issue new token pair (token rotation)
  const { accessToken, refreshToken: newRefreshToken } =
    generateTokenPair(currentUser);

  // Update stored refresh token
  currentUser.refreshToken = newRefreshToken;
  await currentUser.save({ validateBeforeSave: false });

  const payload =
    role === "user"
      ? { user: userPayload }
      : role === "recruiter"
        ? { recruiter: userPayload }
        : { admin: userPayload };

  return { accessToken, refreshToken: newRefreshToken, ...payload };
};

// ─────────────────────────────────────────────
// 7. LOGOUT
// ─────────────────────────────────────────────
export const logout = async (userId, role) => {
  // Clear refresh token from DB
  if (role === "user") {
    await User.findByIdAndUpdate(userId, {
      $unset: { refreshToken: 1 }, // removes field entirely
    });
  } else if (role === "recruiter") {
    await Recruiter.findByIdAndUpdate(userId, {
      $unset: { refreshToken: 1 },
    });
  }
  // Admin has no refresh token stored — nothing to clear
};

// Export cookie options so controller can use them
export { cookieOptions };
