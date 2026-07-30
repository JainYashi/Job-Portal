import api from "./api"

export const getProfile = async () => {
  const response = await api.get("/user/profile")
  return response.data
}

export const updateProfile = async (data) => {
  const response = await api.patch("/user/profile", data)
  return response.data
}

export const uploadResume = async (formData) => {
  const response = await api.put("/user/resume", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  })
  return response.data
}