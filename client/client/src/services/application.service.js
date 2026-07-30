import api from "./api"

export const applyToJob = async (data) => {
  // data is FormData — resume may be a file
  const response = await api.post("/applications", data, {
    headers: { "Content-Type": "multipart/form-data" },
  })
  return response.data
}

export const getMyApplications = async (params = {}) => {
  const response = await api.get("/applications/my", { params })
  return response.data
}

export const withdrawApplication = async (id) => {
  const response = await api.patch(`/applications/${id}/withdraw`)
  return response.data
}

export const updateApplicationStatus = async (id, status) => {
  const response = await api.patch(`/applications/${id}/status`, { status })
  return response.data
}

export const markApplicationViewed = async (id) => {
  const response = await api.patch(`/applications/${id}/view`)
  return response.data
}

export const trackExternalJob = async (jobId) => {
  const response = await api.post("/applications/track", { jobId })
  return response.data
}

export const updateTrackedJob = async (id, status) => {
  const response = await api.patch(`/applications/track/${id}`, { status })
  return response.data
}

export const getTrackedJobs = async () => {
  const response = await api.get("/applications/track/my")
  return response.data
}

export const getJobApplications = async (jobId, params = {}) => {
  const response = await api.get(
    `/recruiter/jobs/${jobId}/applications`,
    { params }
  )
  return response.data
}