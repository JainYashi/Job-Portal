import api from "./api"

export const saveJob = async (jobId) => {
  const response = await api.post(`/saved/${jobId}`)
  return response.data
}

export const unsaveJob = async (jobId) => {
  const response = await api.delete(`/saved/${jobId}`)
  return response.data
}

export const getSavedJobs = async (params = {}) => {
  const response = await api.get("/saved", { params })
  return response.data
}

export const checkJobSaved = async (jobId) => {
  const response = await api.get(`/saved/${jobId}/check`)
  return response.data
}