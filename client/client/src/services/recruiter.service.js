import api from "./api"

export const getRecruiterDashboard = async () => {
  const response = await api.get("/recruiter/dashboard")
  return response.data
}

export const getMyJobs = async (params = {}) => {
  const response = await api.get("/recruiter/jobs", { params })
  return response.data
}