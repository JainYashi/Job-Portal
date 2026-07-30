import jwt from "jsonwebtoken";
import { ENV } from "../config/env.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import User from "../models/user.model.js";
import Recruiter from "../models/recruiter.model.js";

// Admin model inline — since admin is pre-seeded and simple
import mongoose from "mongoose";

// Reuse Admin model if already registered (avoids OverwriteModelError)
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

export const verifyJWT = asyncHandler(async (req, res, next) => {
  // Step 1 — Extract token from header
  const authHeader = req.headers["authorization"];

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new ApiError(401, "Access token missing. Please login.");
  }

  const token = authHeader.split(" ")[1];

  // Step 2 — Verify the token
  let decoded;
  try {
    decoded = jwt.verify(token, ENV.ACCESS_TOKEN_SECRET);
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      throw new ApiError(401, "Access token expired. Please refresh.");
    }
    throw new ApiError(401, "Invalid access token. Please login again.");
  }

  // Step 3 — Find user in correct collection based on role
  const { _id, role } = decoded;
  let currentUser;

  if (role === "user") {
    currentUser = await User.findById(_id);

    if (!currentUser) {
      throw new ApiError(401, "User not found. Please login again.");
    }

    if (currentUser.isBlocked) {
      throw new ApiError(
        403,
        "Your account has been blocked. Contact support.",
      );
    }
  } else if (role === "recruiter") {
    currentUser = await Recruiter.findById(_id);

    if (!currentUser) {
      throw new ApiError(401, "Recruiter not found. Please login again.");
    }

    if (currentUser.status === "suspended") {
      throw new ApiError(403, "Your account has been suspended.");
    }
  } else if (role === "admin") {
    currentUser = await Admin.findById(_id);

    if (!currentUser) {
      throw new ApiError(401, "Admin not found.");
    }
  } else {
    throw new ApiError(403, "Invalid role in token.");
  }

  // Step 4 — Attach to request
  req.user = currentUser;
  req.role = role;

  next();
});
