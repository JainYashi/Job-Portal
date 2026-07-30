import api from "./api"

export const getAllJobs = async (params = {}) => {
  const response = await api.get("/jobs", { params })
  return response.data
}

export const getJobFeed = async (params = {}) => {
  const response = await api.get("/jobs/feed", { params })
  return response.data
}

export const getJobById = async (id) => {
  const response = await api.get(`/jobs/${id}`)
  return response.data
}

export const postJob = async (data) => {
  const response = await api.post("/jobs", data)
  return response.data
}

export const updateJob = async (id, data) => {
  const response = await api.patch(`/jobs/${id}`, data)
  return response.data
}

export const updateJobStatus = async (id, status) => {
  const response = await api.patch(`/jobs/${id}/status`, { status })
  return response.data
}

export const generateDescription = async (data) => {
  const response = await api.post("/jobs/generate-description", data)
  return response.data
}

export const improveDescription = async (data) => {
  const response = await api.post("/jobs/improve-description", data)
  return response.data
}

export const reportJob = async (id, reason) => {
  const response = await api.post(`/jobs/${id}/report`, { reason })
  return response.data
}