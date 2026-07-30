export const ROLES = {
  USER: "user",
  RECRUITER: "recruiter",
  ADMIN: "admin",
}

export const JOB_STATUS = {
  DRAFT: "draft",
  PENDING: "pending",
  ACTIVE: "active",
  PAUSED: "paused",
  REJECTED: "rejected",
  CLOSED: "closed",
  EXPIRED: "expired",
}

export const JOB_SOURCE = {
  PORTAL: "portal",
  AGGREGATED: "aggregated",
}

export const JOB_TYPE = {
  REMOTE: "remote",
  HYBRID: "hybrid",
  ONSITE: "onsite",
}

export const APP_STATUS = {
  APPLIED: "applied",
  UNDER_REVIEW: "under_review",
  SHORTLISTED: "shortlisted",
  INTERVIEW: "interview_scheduled",
  OFFERED: "offered",
  REJECTED: "rejected",
  WITHDRAWN: "withdrawn",
}

export const RECRUITER_STATUS = {
  PENDING: "pending",
  APPROVED: "approved",
  REJECTED: "rejected",
  SUSPENDED: "suspended",
}

export const NOTIFICATION_TYPES = {
  STATUS_UPDATE: "status_update",
  APP_VIEWED: "app_viewed",
  NEW_JOB_DIGEST: "new_job_digest",
  JOB_EXPIRY: "job_expiry",
  NEW_APPLICATION: "new_application",
  CANDIDATE_WITHDREW: "candidate_withdrew",
  JOB_APPROVED: "job_approved",
  JOB_REJECTED: "job_rejected",
  ACCOUNT_APPROVED: "account_approved",
  ACCOUNT_REJECTED: "account_rejected",
}

export const TRUST_SCORE = {
  AUTO_APPROVED: 75,
  PENDING_DEFAULT: 0,
  THRESHOLD: 70,        // above this → job goes live directly
}

export const LIMITS = {
  PORTAL_JOB_EXPIRY_DAYS: 30,
  AGGREGATED_JOB_EXPIRY_DAYS: 15,
  MAX_RESUME_SIZE_MB: 5,
  FREE_AI_ANALYSES: 3,
}