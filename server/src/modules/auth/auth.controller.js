import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";
import {
  candidateSignup,
  candidateLogin,
  recruiterSignup,
  recruiterLogin,
  verifyEmailOtp,
  resendEmailVerificationOtp,
  adminLogin,
  refreshAccessToken,
  logout,
  cookieOptions,
} from "./auth.service.js";

// ─────────────────────────────────────────────
// 1. CANDIDATE SIGNUP
// ─────────────────────────────────────────────
export const handleCandidateSignup = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const { user, requiresVerification } = await candidateSignup({
    name,
    email,
    password,
  });

  return res.status(201).json(
    new ApiResponse(
      201,
      requiresVerification
        ? "Please verify your email to continue."
        : "Account created successfully",
      {
        user,
        requiresVerification,
      },
    ),
  );
});

// ─────────────────────────────────────────────
// 2. CANDIDATE LOGIN
// ─────────────────────────────────────────────
export const handleVerifyEmailOtp = asyncHandler(async (req, res) => {
  const { email, otp, role } = req.body;

  const result = await verifyEmailOtp({ email, otp, role });
  // Auto login (Candidate or Approved Recruiter)
  if (result.autoLogin) {
    return res
      .status(200)
      .cookie("refreshToken", result.refreshToken, cookieOptions)
      .json(
        new ApiResponse(200, "Login successful", {
          user: result.user,
          recruiter: result.recruiter,
          accessToken: result.accessToken,
        }),
      );
  }

  // Pending recruiter
  return res.status(200).json(
    new ApiResponse(
      200,
      result.message,
      {
        recruiter: result.recruiter,
      },
    ),
  );

  // return res.status(200).json(new ApiResponse(200, result.message, result));
});

export const handleResendEmailVerificationOtp = asyncHandler(
  async (req, res) => {
    const { email, role } = req.body;

    const result = await resendEmailVerificationOtp({ email, role });

    return res.status(200).json(new ApiResponse(200, result.message, result));
  },
);

export const handleCandidateLogin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const { user, accessToken, refreshToken } = await candidateLogin({
    email,
    password,
  });

  return res
    .status(200)
    .cookie("refreshToken", refreshToken, cookieOptions)
    .json(
      new ApiResponse(200, "Login successful", {
        user,
        accessToken,
      }),
    );
});

// ─────────────────────────────────────────────
// 3. RECRUITER SIGNUP
// ─────────────────────────────────────────────
export const handleRecruiterSignup = asyncHandler(async (req, res) => {
  console.log("req.body →", req.body);
  console.log("req.file →", req.file);
  const {
    name,
    email,
    password,
    companyName,
    companyWebsite,
    designation,
    linkedin,
  } = req.body;

  // req.file comes from uploadIdProof multer middleware
  // will be undefined if recruiter didn't upload ID proof (optional)
  const idProofFile = req.file || null;

  const { recruiter, requiresVerification, autoApproved, approvalReason } =
    await recruiterSignup({
      name,
      email,
      password,
      companyName,
      companyWebsite,
      designation,
      linkedin,
      idProofFile,
    });

  const message = requiresVerification
    ? "Please verify your email to continue."
    : autoApproved
      ? "Account created and approved. Welcome aboard!"
      : "Application submitted. You will be notified once reviewed by our team.";

  return res.status(201).json(
    new ApiResponse(201, message, {
      recruiter,
      requiresVerification,
      autoApproved,
    }),
  );
});

// ─────────────────────────────────────────────
// 4. RECRUITER LOGIN
// ─────────────────────────────────────────────
export const handleRecruiterLogin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const { recruiter, accessToken, refreshToken } = await recruiterLogin({
    email,
    password,
  });

  return res
    .status(200)
    .cookie("refreshToken", refreshToken, cookieOptions)
    .json(
      new ApiResponse(200, "Login successful", {
        recruiter,
        accessToken,
      }),
    );
});

// ─────────────────────────────────────────────
// 5. ADMIN LOGIN
// ─────────────────────────────────────────────
export const handleAdminLogin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const { admin, accessToken, refreshToken } = await adminLogin({
    email,
    password,
  });

  return res
    .status(200)
    .cookie("refreshToken", refreshToken, cookieOptions)
    .json(
      new ApiResponse(200, "Admin login successful", {
        admin,
        accessToken,
      }),
    );
});

// ─────────────────────────────────────────────
// 6. REFRESH ACCESS TOKEN
// ─────────────────────────────────────────────
export const handleRefreshToken = asyncHandler(async (req, res) => {
  // Read refresh token from httpOnly cookie
  // This is why cookieParser middleware is needed in app.js
  const incomingRefreshToken = req.cookies?.refreshToken;

  const {
    accessToken,
    refreshToken: newRefreshToken,
    user,
    recruiter,
    admin,
  } = await refreshAccessToken(incomingRefreshToken);

  return res
    .status(200)
    .cookie("refreshToken", newRefreshToken, cookieOptions)
    .json(
      new ApiResponse(200, "Access token refreshed", {
        accessToken,
        user,
        recruiter,
        admin,
      }),
    );
});

// ─────────────────────────────────────────────
// 7. LOGOUT
// ─────────────────────────────────────────────
export const handleLogout = asyncHandler(async (req, res) => {
  // req.user and req.role are set by verifyJWT middleware
  await logout(req.user._id, req.role);

  // Clear options — same as cookieOptions but maxAge: 0
  const clearCookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
  };

  return res
    .status(200)
    .clearCookie("refreshToken", clearCookieOptions)
    .json(new ApiResponse(200, "Logged out successfully", {}));
});

// ─────────────────────────────────────────────
// 8. GET CURRENT USER
// ─────────────────────────────────────────────
export const handleGetCurrentUser = asyncHandler(async (req, res) => {
  // req.user, req.role, req.recruiter set by verifyJWT middleware
  // Returns the authenticated user's data

  const userData = {
    user: req.user,
    recruiter: req.recruiter,
    admin: req.admin,
  };

  return res
    .status(200)
    .json(new ApiResponse(200, "Current user fetched successfully", userData));
});
