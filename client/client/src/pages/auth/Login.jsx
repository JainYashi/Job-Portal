import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { useDispatch } from "react-redux";
import {
  IconBriefcase,
  IconEye,
  IconEyeOff,
  IconAlertCircle,
  IconBrandGoogle,
} from "@tabler/icons-react";
import { setCredentials } from "../../features/auth/authSlice";
import {
  candidateLogin,
  recruiterLogin,
  adminLogin,
} from "../../services/auth.service";
import toast from "react-hot-toast";
import { connectSocket } from "../../socket/socketService";

// ── Reusable input style ──
const inputStyle = {
  width: "100%",
  border: "1px solid #d1d5db",
  borderRadius: "8px",
  padding: "10px 12px",
  fontSize: "14px",
  color: "#111827",
  outline: "none",
  boxSizing: "border-box",
  background: "white",
  transition: "border-color 0.15s",
};

const Login = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [role, setRole] = useState("candidate");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const { mutate: handleLogin, isPending } = useMutation({
    mutationFn: async (data) => {
      if (role === "candidate") return await candidateLogin(data);
      if (role === "recruiter") return await recruiterLogin(data);
      if (role === "admin") return await adminLogin(data);
    },
    onSuccess: (response) => {
      const { user, recruiter, admin, accessToken } = response.data;
      const currentUser = user || recruiter || admin;

      dispatch(
        setCredentials({
          user: currentUser,
          accessToken,
          role: currentUser.role,
        }),
      );
connectSocket(accessToken)
      toast.success(`Welcome back, ${currentUser.name?.split(" ")[0]}!`);

      if (currentUser.role === "user") navigate("/feed");
      else if (currentUser.role === "recruiter")
        navigate("/recruiter/dashboard");
      else if (currentUser.role === "admin") navigate("/admin/dashboard");
    },
    onError: (error) => {
      const msg =
        error?.response?.data?.message ||
        "Something went wrong. Please try again.";
      setErrorMsg(msg);
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg("");
    if (!email || !password) {
      setErrorMsg("Email and password are required.");
      return;
    }
    handleLogin({ email, password });
  };

  const roles = [
    { id: "candidate", label: "Candidate" },
    { id: "recruiter", label: "Recruiter" },
    { id: "admin", label: "Admin" },
  ];

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f9fafb",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px 16px",
      }}
    >
      <div style={{ width: "100%", maxWidth: "420px" }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: "28px" }}>
          <Link
            to="/"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              color: "#111827",
              fontWeight: 600,
              fontSize: "17px",
              textDecoration: "none",
            }}
          >
            <IconBriefcase size={22} />
            JobPortal
          </Link>
        </div>

        {/* Card */}
        <div
          style={{
            background: "white",
            border: "1px solid #e5e7eb",
            borderRadius: "16px",
            padding: "32px",
            boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
          }}
        >
          {/* Heading */}
          <div style={{ textAlign: "center", marginBottom: "24px" }}>
            <h1
              style={{
                fontSize: "20px",
                fontWeight: 600,
                color: "#111827",
                marginBottom: "4px",
              }}
            >
              Sign in to your account
            </h1>
            <p style={{ fontSize: "14px", color: "#6b7280" }}>
              Select your role to continue
            </p>
          </div>

          {/* Role selector */}
          <div
            style={{
              display: "flex",
              gap: "4px",
              background: "#f3f4f6",
              borderRadius: "10px",
              padding: "4px",
              marginBottom: "24px",
            }}
          >
            {roles.map((r) => (
              <button
                key={r.id}
                onClick={() => {
                  setRole(r.id);
                  setErrorMsg("");
                }}
                style={{
                  flex: 1,
                  padding: "8px 0",
                  fontSize: "13px",
                  borderRadius: "7px",
                  border: "none",
                  cursor: "pointer",
                  transition: "all 0.15s",
                  background: role === r.id ? "white" : "transparent",
                  color: role === r.id ? "#111827" : "#6b7280",
                  fontWeight: role === r.id ? 500 : 400,
                  boxShadow:
                    role === r.id ? "0 1px 3px rgba(0,0,0,0.08)" : "none",
                }}
              >
                {r.label}
              </button>
            ))}
          </div>

          {/* Error */}
          {errorMsg && (
            <div
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: "8px",
                background: "#fef2f2",
                border: "1px solid #fecaca",
                borderRadius: "8px",
                padding: "10px 12px",
                marginBottom: "16px",
              }}
            >
              <IconAlertCircle
                size={16}
                style={{ color: "#ef4444", marginTop: "1px", flexShrink: 0 }}
              />
              <p style={{ fontSize: "13px", color: "#dc2626" }}>{errorMsg}</p>
            </div>
          )}

          {/* Form */}
          <form
            onSubmit={handleSubmit}
            style={{ display: "flex", flexDirection: "column", gap: "16px" }}
          >
            {/* Email */}
            <div>
              <label
                style={{
                  display: "block",
                  fontSize: "13px",
                  fontWeight: 500,
                  color: "#374151",
                  marginBottom: "6px",
                }}
              >
                Email address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                style={inputStyle}
                onFocus={(e) => (e.target.style.borderColor = "#6b7280")}
                onBlur={(e) => (e.target.style.borderColor = "#d1d5db")}
                autoComplete="email"
              />
            </div>

            {/* Password */}
            <div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "6px",
                }}
              >
                <label
                  style={{
                    fontSize: "13px",
                    fontWeight: 500,
                    color: "#374151",
                  }}
                >
                  Password
                </label>
                {/* <span
                  style={{
                    fontSize: "12px",
                    color: "#9ca3af",
                    cursor: "pointer",
                  }}
                >
                  Forgot password?
                </span> */}
              </div>
              <div style={{ position: "relative" }}>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  style={{ ...inputStyle, paddingRight: "40px" }}
                  onFocus={(e) => (e.target.style.borderColor = "#6b7280")}
                  onBlur={(e) => (e.target.style.borderColor = "#d1d5db")}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: "absolute",
                    right: "12px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    color: "#9ca3af",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  {showPassword ? (
                    <IconEyeOff size={16} />
                  ) : (
                    <IconEye size={16} />
                  )}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isPending}
              style={{
                width: "100%",
                background: isPending ? "#4b5563" : "#111827",
                color: "white",
                padding: "11px",
                borderRadius: "8px",
                fontSize: "14px",
                fontWeight: 500,
                border: "none",
                cursor: isPending ? "not-allowed" : "pointer",
                marginTop: "4px",
                transition: "background 0.15s",
              }}
            >
              {isPending ? "Signing in..." : "Sign in"}
            </button>
          </form>

          {/* Divider */}
          {role === "candidate" && (
            <>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  margin: "20px 0",
                }}
              >
                <div
                  style={{ flex: 1, height: "1px", background: "#f3f4f6" }}
                />
                <span style={{ fontSize: "12px", color: "#d1d5db" }}>or</span>
                <div
                  style={{ flex: 1, height: "1px", background: "#f3f4f6" }}
                />
              </div>

              <a
                href={`${import.meta.env.VITE_API_URL}/auth/google`}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                  width: "100%",
                  padding: "11px",
                  borderRadius: "8px",
                  border: "1px solid #d1d5db",
                  background: "white",
                  color: "#111827",
                  fontSize: "14px",
                  fontWeight: 500,
                  textDecoration: "none",
                  cursor: "pointer",
                  transition: "all 0.15s",
                  marginBottom: "16px",
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = "#f9fafb";
                  e.target.style.borderColor = "#9ca3af";
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = "white";
                  e.target.style.borderColor = "#d1d5db";
                }}
              >
                <IconBrandGoogle size={18} />
                Sign in with Google
              </a>
            </>
          )}

          {/* Links */}
          <p
            style={{
              textAlign: "center",
              fontSize: "13px",
              color: "#6b7280",
              marginBottom: "8px",
            }}
          >
            Don't have an account?{" "}
            <Link
              to="/auth/signup"
              style={{
                color: "#111827",
                fontWeight: 500,
                textDecoration: "none",
              }}
            >
              Sign up for free
            </Link>
          </p>
          <p
            style={{
              textAlign: "center",
              fontSize: "13px",
              color: "#6b7280",
            }}
          >
            Want to hire?{" "}
            <Link
              to="/auth/recruiter/signup"
              style={{
                color: "#111827",
                fontWeight: 500,
                textDecoration: "none",
              }}
            >
              Register as recruiter
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
