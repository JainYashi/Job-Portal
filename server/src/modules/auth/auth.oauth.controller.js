import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";
import { generateTokenPair } from "../../utils/generateTokens.js";
import Recruiter from "../../models/recruiter.model.js";
import ApiError from "../../utils/ApiError.js";
import { cookieOptions } from "./auth.service.js";
import { ENV } from "../../config/env.js";

export const handleGoogleCallback = asyncHandler(async (req, res) => {
  const user = req.user;
  if (!user) {
    throw new ApiError(401, "Google authentication failed.");
  }

  const existingRecruiter = await Recruiter.findOne({ email: user.email });
  if (existingRecruiter) {
    throw new ApiError(
      409,
      "This email is already registered as a recruiter. Please use recruiter login instead.",
    );
  }

  const { accessToken, refreshToken } = generateTokenPair(user);
  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  const redirectUrl = new URL("/auth/google/success", ENV.CLIENT_URL);
  redirectUrl.searchParams.set("accessToken", accessToken);

  return res
    .cookie("refreshToken", refreshToken, cookieOptions)
    .redirect(redirectUrl.toString());
});
