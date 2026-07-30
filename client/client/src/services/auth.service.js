import api from "./api";

// ── Candidate ──
export const candidateSignup = async (data) => {
  const response = await api.post("/auth/user/signup", data);
  return response.data;
};

export const candidateLogin = async (data) => {
  const response = await api.post("/auth/user/login", data);
  return response.data;
};
// ── Email Verification ──
export const verifyEmailOtp = async (data) => {
  const response = await api.post("/auth/verify-email", data);
  return response.data;
};

export const resendEmailVerificationOtp = async (data) => {
  const response = await api.post("/auth/resend-otp", data);
  return response.data;
};

// ── Recruiter ──
export const recruiterSignup = async (data) => {
  // data is FormData because it may contain a file (idProof)
  const response = await api.post("/auth/recruiter/signup", data, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export const recruiterLogin = async (data) => {
  const response = await api.post("/auth/recruiter/login", data);
  return response.data;
};

// ── Admin ──
export const adminLogin = async (data) => {
  const response = await api.post("/auth/admin/login", data);
  return response.data;
};

// ── Token ──
export const refreshToken = async () => {
  const response = await api.post("/auth/refresh");
  return response.data;
};

export const logout = async () => {
  const response = await api.post("/auth/logout");
  return response.data;
};

// ── Get Current User ──
export const getCurrentUser = async () => {
  const response = await api.get("/auth/me");
  return response.data;
};
