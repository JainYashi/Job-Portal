import { Router } from "express"
import { verifyJWT } from "../../middleware/auth.middleware.js"
import { isCandidate } from "../../middleware/role.middleware.js"
import { uploadResume } from "../../middleware/upload.middleware.js"
import {
  handleGetProfile,
  handleUpdateProfile,
  handleUploadResume,
} from "./user.controller.js"

const router = Router()

router.get("/profile", verifyJWT, isCandidate, handleGetProfile)
router.patch("/profile", verifyJWT, isCandidate, handleUpdateProfile)
router.put(
  "/resume",
  verifyJWT,
  isCandidate,
  uploadResume.single("resume"),
  handleUploadResume
)

export default router