import { Router } from "express";
import passport from "passport";
import {
  handleCandidateSignup,
  handleCandidateLogin,
  handleVerifyEmailOtp,
  handleResendEmailVerificationOtp,
  handleRecruiterSignup,
  handleRecruiterLogin,
  handleAdminLogin,
  handleRefreshToken,
  handleLogout,
  handleGetCurrentUser,
} from "./auth.controller.js";
import { handleGoogleCallback } from "./auth.oauth.controller.js";
import { verifyJWT } from "../../middleware/auth.middleware.js";
import { uploadIdProof } from "../../middleware/upload.middleware.js";

const router = Router();

// ── Candidate ──
router.post("/user/signup", handleCandidateSignup);
router.post("/user/login", handleCandidateLogin);
router.post("/verify-email", handleVerifyEmailOtp);
router.post("/resend-otp", handleResendEmailVerificationOtp);
router.get(
  "/google",
  passport.authenticate("google", { scope: ["profile", "email"] }),
);
router.get(
  "/google/callback",
  passport.authenticate("google", {
    session: false,
    failureRedirect: "/auth/google/failure",
  }),
  handleGoogleCallback,
);

// ── Recruiter ──
// uploadIdProof.single("idProof") runs before controller
// If file is attached → req.file is populated
// If no file → req.file is undefined (idProof is optional)
router.post(
  "/recruiter/signup",
  uploadIdProof.single("idProof"),
  handleRecruiterSignup,
);
router.post("/recruiter/login", handleRecruiterLogin);

// ── Admin ──
router.post("/admin/login", handleAdminLogin);

// ── Token management ──
// Refresh is public — no verifyJWT (token is expired, can't verify it)
router.post("/refresh", handleRefreshToken);

// Logout is protected — must be logged in to logout
router.post("/logout", verifyJWT, handleLogout);

// Get current authenticated user
router.get("/me", verifyJWT, handleGetCurrentUser);

export default router;
