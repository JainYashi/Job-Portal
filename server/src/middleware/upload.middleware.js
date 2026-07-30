import { CloudinaryStorage } from "multer-storage-cloudinary"
import cloudinary from "../config/cloudinary.js"
import multer from "multer"
import ApiError from "../utils/ApiError.js"

const resumeStorage = multer.memoryStorage();
// const resumeStorage = new CloudinaryStorage({
//   cloudinary,
//   params: async (req, file) => {
//     // Extract original extension
//     const ext = file.originalname.split(".").pop().toLowerCase()
//     return {
//       folder: "job-portal/resumes",
//       resource_type: "raw",
//       // Store with .pdf extension in filename
//       // This makes Cloudinary serve correct content-type
//       public_id: `resume_${Date.now()}.${ext}`,
//     }
//   },
// })

// Storage config for ID proofs (recruiter signup)
const idProofStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "job-portal/id-proofs",
    resource_type: "raw",
    allowed_formats: ["pdf", "jpg", "jpeg", "png"],
  },
})

// File size + type validator
const fileFilter = (req, file, cb) => {
  const allowedMimes = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "image/jpeg",
    "image/png",
  ]

  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true)          // accept file
  } else {
    cb(
      new ApiError(400, "Invalid file type. Only PDF, DOC, DOCX, JPG, PNG allowed."),
      false                 // reject file
    )
  }
}

// 5MB size limit
const MAX_SIZE = 5 * 1024 * 1024

export const uploadResume = multer({
  storage: resumeStorage,
  limits: { fileSize: MAX_SIZE },
  fileFilter,
})

export const uploadIdProof = multer({
  storage: idProofStorage,
  limits: { fileSize: MAX_SIZE },
  fileFilter,
})