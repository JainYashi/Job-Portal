export const formatDate = (date) => {
  const d = new Date(date)
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

export const timeAgo = (date) => {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000)
  if (seconds < 60) return "Just now"
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  return formatDate(date)
}

export const daysLeft = (expiresAt) => {
  const diff = new Date(expiresAt) - new Date()
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24))
  if (days <= 0) return "Expired"
  if (days === 1) return "Expires tomorrow"
  return `Expires in ${days} days`
}

// export const getViewableUrl = (url) => {
//   if (!url) return ""

//   if (url.includes("cloudinary.com")) {
//     // Convert raw upload to image type
//     // Add .pdf extension so browser knows to render inline
//     let viewUrl = url.replace(
//       "/raw/upload/",
//       "/image/upload/fl_attachment:false/"
//     )

//     // Add .pdf extension if not already present
//     if (!viewUrl.endsWith(".pdf")) {
//       viewUrl = viewUrl + ".pdf"
//     }

//     return viewUrl
//   }

//   return url
// }

// export const getViewableUrl = (url) => {
//   if (!url) return ""

//   if (url.includes("cloudinary.com")) {
//     // For raw uploads — swap to use Cloudinary's inline PDF viewer
//     // by redirecting through their fl_inline flag
//     if (url.includes("/raw/upload/")) {
//       return url.replace(
//         "/raw/upload/",
//         "/raw/upload/fl_inline/"
//       )
//     }
//   }

//   return url
// }
export const getViewableUrl = (url) => {
  if (!url) return ""

  // If URL already has .pdf extension — open directly
  // Browser will render it inline
  if (url.toLowerCase().endsWith(".pdf")) {
    return url
  }

  // Old URLs without extension — use Google Docs viewer
  return `https://docs.google.com/viewer?url=${encodeURIComponent(url)}`
}