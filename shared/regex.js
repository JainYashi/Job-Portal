// Public email providers — used in auto-approval logic
export const PUBLIC_EMAIL_DOMAINS = [
  "gmail.com",
  "yahoo.com",
  "hotmail.com",
  "outlook.com",
  "live.com",
  "icloud.com",
  "protonmail.com",
  "aol.com",
  "ymail.com",
  "rediffmail.com",
]

export const isPublicEmail = (email) => {
  const domain = email.split("@")[1]?.toLowerCase()
  return PUBLIC_EMAIL_DOMAINS.includes(domain)
}

export const extractDomain = (email) => {
  return email.split("@")[1]?.toLowerCase()
}

export const extractWebsiteDomain = (url) => {
  try {
    const { hostname } = new URL(url)
    // Remove www. prefix if present
    return hostname.replace(/^www\./, "").toLowerCase()
  } catch {
    return null
  }
}

// Standard email format validation
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}