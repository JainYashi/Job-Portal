import User from "../../models/user.model.js"
import ApiError from "../../utils/ApiError.js"
import cloudinary from "../../config/cloudinary.js"
import streamifier from "streamifier"

// ─────────────────────────────────────────────
// 1. GET PROFILE
// ─────────────────────────────────────────────
export const getProfile = async (userId) => {
  const user = await User.findById(userId)

  if (!user) {
    throw new ApiError(404, "User not found.")
  }

  return { user }
}

// ─────────────────────────────────────────────
// 2. UPDATE PROFILE
// ─────────────────────────────────────────────
export const updateProfile = async (userId, updateData) => {
  const { name, profile } = updateData

  const user = await User.findById(userId)

  if (!user) {
    throw new ApiError(404, "User not found.")
  }

  if (name) user.name = name.trim()

  if (profile) {
    if (profile.bio !== undefined) {
      user.profile.bio = profile.bio
    }
    if (profile.location !== undefined) {
      user.profile.location = profile.location
    }
    if (profile.skills !== undefined) {
      if (!Array.isArray(profile.skills)) {
        throw new ApiError(400, "Skills must be an array.")
      }
      user.profile.skills = profile.skills
    }
    if (profile.jobPreferences !== undefined) {
      user.profile.jobPreferences = {
        ...user.profile.jobPreferences,
        ...profile.jobPreferences,
      }
    }
  }

  await user.save({ validateBeforeSave: false })

  // Return fresh copy from DB
  const updatedUser = await User.findById(userId)

  return { user: updatedUser }
}

// ─────────────────────────────────────────────
// 3. UPLOAD / REPLACE RESUME
// ─────────────────────────────────────────────
// export const uploadResume = async (userId, resumeFile) => {
//   if (!resumeFile) {
//     throw new ApiError(
//       400,
//       "Please upload a valid file (PDF, DOC, DOCX)."
//     )
//   }

//   const user = await User.findById(userId)

//   if (!user) {
//     throw new ApiError(404, "User not found.")
//   }

//   // Update resume on profile
//   user.profile.resume = {
//     url: resumeFile.path,       // Cloudinary URL
//     publicId: resumeFile.filename, // Cloudinary publicId
//   }

//   await user.save({ validateBeforeSave: false })

//   return { resume: user.profile.resume }
// }
export const uploadResume = async (userId, resumeFile) => {
  if (!resumeFile) {
    throw new ApiError(
      400,
      "Please upload a valid file (PDF, DOC, DOCX)."
    )
  }

  const user = await User.findById(userId)

  if (!user) {
    throw new ApiError(404, "User not found.")
  }

  const extension = resumeFile.originalname.split(".").pop()

  const uploadResult = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "job-portal/resumes",
        resource_type: "raw",
        public_id: `resume_${Date.now()}.${extension}`,
        overwrite: true,
      },
      (error, result) => {
        if (error) return reject(error)
        resolve(result)
      }
    )

    streamifier.createReadStream(resumeFile.buffer).pipe(stream)
  })
console.log(uploadResult)
  user.profile.resume = {
    url: uploadResult.secure_url,
    publicId: uploadResult.public_id,
  }

  await user.save({ validateBeforeSave: false })

  return {
    resume: user.profile.resume,
  }
}