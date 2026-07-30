import api from "./api"

export const getAnalytics = async () => {
  const response = await api.get("/admin/analytics")
  return response.data
}

export const getAllRecruiters = async (params = {}) => {
  const response = await api.get("/admin/recruiters", { params })
  return response.data
}

export const approveRecruiter = async (id) => {
  const response = await api.patch(`/admin/recruiters/${id}/approve`)
  return response.data
}

export const rejectRecruiter = async (id, reason) => {
  const response = await api.patch(`/admin/recruiters/${id}/reject`, {
    reason,
  })
  return response.data
}

export const adjustTrustScore = async (id, trustScore) => {
  const response = await api.patch(
    `/admin/recruiters/${id}/trust-score`,
    { trustScore }
  )
  return response.data
}

export const suspendRecruiter = async (id) => {
  const response = await api.patch(`/admin/recruiters/${id}/suspend`)
  return response.data
}

export const unsuspendRecruiter = async (id) => {
  const response = await api.patch(`/admin/recruiters/${id}/unsuspend`)
  return response.data
}

export const getAllJobsAdmin = async (params = {}) => {
  const response = await api.get("/admin/jobs", { params })
  return response.data
}

export const approveJob = async (id) => {
  const response = await api.patch(`/admin/jobs/${id}/approve`)
  return response.data
}

export const rejectJob = async (id, reason) => {
  const response = await api.patch(`/admin/jobs/${id}/reject`, {
    reason,
  })
  return response.data
}

export const deleteJob = async (id) => {
  const response = await api.delete(`/admin/jobs/${id}`)
  return response.data
}

export const getAllUsers = async (params = {}) => {
  const response = await api.get("/admin/users", { params })
  return response.data
}

export const blockUser = async (id) => {
  const response = await api.patch(`/admin/users/${id}/block`)
  return response.data
}

export const unblockUser = async (id) => {
  const response = await api.patch(`/admin/users/${id}/unblock`)
  return response.data
}

export const getAllReports = async (params = {}) => {
  const response = await api.get("/admin/reports", { params })
  return response.data
}

export const dismissReport = async (id) => {
  const response = await api.patch(`/admin/reports/${id}/dismiss`)
  return response.data
}

export const actionReport = async (id, action, note) => {
  const response = await api.patch(`/admin/reports/${id}/action`, {
    action,
    note,
  })
  return response.data
}