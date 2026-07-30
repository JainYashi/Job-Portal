import ApiError from "../utils/ApiError.js"

// Only candidates can access this route
export const isCandidate = (req, res, next) => {
  if (req.role !== "user") {
    throw new ApiError(
      403,
      "Access denied. This route is for candidates only."
    )
  }
  next()
}

// Only approved, non-suspended recruiters can access this route
export const isRecruiter = (req, res, next) => {
  if (req.role !== "recruiter") {
    throw new ApiError(
      403,
      "Access denied. This route is for recruiters only."
    )
  }

  // Extra checks specific to recruiter
  if (req.user.status === "pending") {
    throw new ApiError(
      403,
      "Your account is pending approval. You cannot access this yet."
    )
  }

  if (req.user.status === "rejected") {
    throw new ApiError(
      403,
      "Your account was rejected. Contact support."
    )
  }

  if (req.user.status === "suspended") {
    throw new ApiError(
      403,
      "Your account has been suspended."
    )
  }

  next()
}

// Only admin can access this route
export const isAdmin = (req, res, next) => {
  if (req.role !== "admin") {
    throw new ApiError(
      403,
      "Access denied. Admin only."
    )
  }
  next()
}