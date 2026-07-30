import asyncHandler from "../../utils/asyncHandler.js"
import ApiResponse from "../../utils/ApiResponse.js"
import {
  getProfile,
  updateProfile,
  uploadResume,
} from "./user.service.js"

// ─────────────────────────────────────────────
// GET PROFILE
// ─────────────────────────────────────────────
export const handleGetProfile = asyncHandler(async (req, res) => {
  const { user } = await getProfile(req.user._id)

  return res
    .status(200)
    .json(
      new ApiResponse(200, "Profile fetched successfully", { user })
    )
})

// ─────────────────────────────────────────────
// UPDATE PROFILE
// ─────────────────────────────────────────────
export const handleUpdateProfile = asyncHandler(async (req, res) => {
  const { user } = await updateProfile(req.user._id, req.body)

  return res
    .status(200)
    .json(
      new ApiResponse(200, "Profile updated successfully", { user })
    )
})

// ─────────────────────────────────────────────
// UPLOAD RESUME
// ─────────────────────────────────────────────
export const handleUploadResume = asyncHandler(async (req, res) => {
   console.log(req.file);
  const { resume } = await uploadResume(req.user._id, req.file)

  return res
    .status(200)
    .json(
      new ApiResponse(200, "Resume uploaded successfully", { resume })
    )
})