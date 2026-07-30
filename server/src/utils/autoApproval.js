import Dns2 from "dns2"
import axios from "axios"
import {
  isPublicEmail,
  extractDomain,
  extractWebsiteDomain,
} from "../../../shared/regex.js"
import { TRUST_SCORE } from "../../../shared/constants.js"

// ── Check 1: Is it a public email provider? ──
const checkIsCompanyEmail = (email) => {
  return !isPublicEmail(email)
}

// ── Check 2: Does email domain match website domain? ──
const checkDomainMatch = (email, companyWebsite) => {
  const emailDomain = extractDomain(email)
  const websiteDomain = extractWebsiteDomain(companyWebsite)

  if (!emailDomain || !websiteDomain) return false
  return emailDomain === websiteDomain
}

// ── Check 3: Does the email domain have a mail server? ──
// Queries real DNS records — fake domains won't have MX records
const checkMXRecord = async (email) => {
  try {
    const domain = extractDomain(email)
    if (!domain) return false

    const dns = new Dns2()
    const result = await dns.resolve(domain, "MX")

    return result.answers && result.answers.length > 0
  } catch {
    // DNS lookup failed → domain likely doesn't exist
    return false
  }
}

// ── Check 4: Does the company website actually respond? ──
// Real companies have real websites that respond to HTTP requests
const checkWebsiteExists = async (companyWebsite) => {
  try {
    const response = await axios.get(companyWebsite, {
      timeout: 5000,                          // fail after 5 seconds
      validateStatus: (status) => status < 500, // anything under 500 = site exists
      headers: {
        // Mimic a browser so sites don't block the request
        "User-Agent": "Mozilla/5.0 (compatible; JobPortalBot/1.0)",
      },
    })
    return true
  } catch {
    // Connection refused, timeout, DNS failure → site doesn't exist
    return false
  }
}

// ── Main function — runs all 4 checks ──
export const runAutoApproval = async (email, companyWebsite) => {
  const checkResults = {
    isCompanyEmail: false,
    domainMatches: false,
    mxRecordExists: false,
    websiteExists: false,
  }

  // Check 1 — public email (sync, fast)
  checkResults.isCompanyEmail = checkIsCompanyEmail(email)
  if (!checkResults.isCompanyEmail) {
    return {
      approved: false,
      trustScore: TRUST_SCORE.PENDING_DEFAULT,
      reason: "Public email provider detected. Please use your company email.",
      checkResults,
    }
  }

  // Check 2 — domain match (sync, fast)
  checkResults.domainMatches = checkDomainMatch(email, companyWebsite)
  if (!checkResults.domainMatches) {
    const emailDomain = extractDomain(email)
    const websiteDomain = extractWebsiteDomain(companyWebsite)
    return {
      approved: false,
      trustScore: TRUST_SCORE.PENDING_DEFAULT,
      reason: `Email domain (${emailDomain}) does not match company website domain (${websiteDomain}).`,
      checkResults,
    }
  }

  // Check 3 + 4 — run async checks in parallel (saves time)
  // Both DNS lookup and website ping run at the same time
  const [mxExists, siteExists] = await Promise.all([
    checkMXRecord(email),
    checkWebsiteExists(companyWebsite),
  ])

  checkResults.mxRecordExists = mxExists
  checkResults.websiteExists = siteExists

  if (!mxExists) {
    return {
      approved: false,
      trustScore: TRUST_SCORE.PENDING_DEFAULT,
      reason: "Email domain has no mail server. This does not appear to be a valid company email.",
      checkResults,
    }
  }

  if (!siteExists) {
    return {
      approved: false,
      trustScore: TRUST_SCORE.PENDING_DEFAULT,
      reason: "Company website could not be reached. Please enter a valid company website.",
      checkResults,
    }
  }

  // ── All 4 checks passed ──
  return {
    approved: true,
    trustScore: TRUST_SCORE.AUTO_APPROVED,
    reason: "All checks passed. Auto approved.",
    checkResults,
  }
}