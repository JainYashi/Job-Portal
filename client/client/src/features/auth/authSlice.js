import { createSlice } from "@reduxjs/toolkit"

const initialState = {
  user: null,
  accessToken: null,
  isAuthenticated: false,
  role: null,             // "user" | "recruiter" | "admin"
}

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials: (state, action) => {
      const { user, accessToken, role } = action.payload
      state.user = user
      state.accessToken = accessToken
      state.isAuthenticated = true
      state.role = role || user?.role
    },
    clearCredentials: (state) => {
      state.user = null
      state.accessToken = null
      state.isAuthenticated = false
      state.role = null
    },
    updateUser: (state, action) => {
      state.user = { ...state.user, ...action.payload }
    },
  },
})

export const { setCredentials, clearCredentials, updateUser } = authSlice.actions
export default authSlice.reducer

// Selectors
export const selectCurrentUser = (state) => state.auth.user
export const selectAccessToken = (state) => state.auth.accessToken
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated
export const selectRole = (state) => state.auth.role