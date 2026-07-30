import { LIMITS } from "../../../shared/constants.js"
import he from "he";
// ─────────────────────────────────────────────
// Converts RemoteOK API job → your Job schema
// ─────────────────────────────────────────────
export const normalizeRemoteOKJob = (job) => {
  const expiresAt = new Date(
    Date.now() +
      LIMITS.AGGREGATED_JOB_EXPIRY_DAYS * 24 * 60 * 60 * 1000
  )

  // RemoteOK provides tags as skills array
  // e.g. ["React", "Node.js", "MongoDB"]
  const skills = Array.isArray(job.tags)
    ? job.tags.map((tag) => tag.trim()).filter(Boolean)
    : []

  // Clean description — RemoteOK sometimes sends HTML
  // const cleanDescription = (html) => {
  //   if (!html) return ""
  //   // Remove HTML tags
  //   return html
  //     .replace(/<[^>]*>/g, " ")
  //     .replace(/&amp;/g, "&")
  //     .replace(/&lt;/g, "<")
  //     .replace(/&gt;/g, ">")
  //     .replace(/&nbsp;/g, " ")
  //     .replace(/\s+/g, " ")
  //     .trim()
  // }
  const cleanDescription = (html = "") => {
  return he
    .decode(html)
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
};

  return {
    title: job.position?.trim() || "Untitled Job",
    company: job.company?.trim() || "Unknown Company",
    description: cleanDescription(job.description) || job.position || "",
    skillsRequired: skills,
    location: "Remote",               // RemoteOK is remote-only
    jobType: "remote",
    salaryRange: {
      min: job.salary_min ? Number(job.salary_min) : 0,
      max: job.salary_max ? Number(job.salary_max) : 0,
    },
    experienceRequired: "",
    source: "aggregated",
    status: "active",
    applyUrl: job.url || `https://remoteok.com/remote-jobs/${job.slug}`,
    externalId: String(job.id),       // RemoteOK unique job ID
    expiresAt,
    lastFetchedAt: new Date(),
    applicationsCount: 0,
    clickCount: 0,
    reportCount: 0,
  }
}