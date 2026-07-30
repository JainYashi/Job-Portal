import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { useDispatch } from "react-redux";
import {
  IconBriefcase,
  IconEye,
  IconEyeOff,
  IconAlertCircle,
  IconCheck,
  IconBrandGoogle,
} from "@tabler/icons-react";
import { setCredentials } from "../../features/auth/authSlice";
import { candidateSignup,verifyEmailOtp,resendEmailVerificationOtp } from "../../services/auth.service";
import toast from "react-hot-toast";
import { connectSocket } from "../../socket/socketService";

// ── Shared input style ──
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

// ── Password strength calculator ──
// Returns score 0-4 and label
const getPasswordStrength = (password) => {
  if (!password) return { score: 0, label: "", color: "" };

  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  const levels = [
    { label: "", color: "#e5e7eb" },
    { label: "Weak", color: "#ef4444" },
    { label: "Fair", color: "#f59e0b" },
    { label: "Good", color: "#3b82f6" },
    { label: "Strong", color: "#22c55e" },
  ];

  return { score, ...levels[score] };
};

const CandidateSignup = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [otp, setOtp] = useState("");
const [showOtpSection, setShowOtpSection] = useState(false);

  const strength = getPasswordStrength(password);

  const { mutate: handleSignup, isPending } = useMutation({
    mutationFn: candidateSignup,
    // onSuccess: (response) => {
    //   const { user, accessToken } = response.data;

    //   dispatch(
    //     setCredentials({
    //       user,
    //       accessToken,
    //       role: user.role,
    //     }),
    //   );

    //   toast.success(`Welcome to JobPortal, ${user.name?.split(" ")[0]}!`);
    //   // Redirect to profile so they can complete setup
    //   navigate("/profile");
    // },
    onSuccess: () => {
  toast.success("OTP sent to your email.");
  setShowOtpSection(true);
},
    onError: (error) => {
      const msg =
        error?.response?.data?.message ||
        "Something went wrong. Please try again.";
      setErrorMsg(msg);
    },
  });
  const { mutate: handleVerifyOtp, isPending: isVerifyingOtp } = useMutation({
  mutationFn: verifyEmailOtp,
  onSuccess: (response) => {
    const { user, accessToken } = response.data;

    dispatch(
      setCredentials({
        user,
        accessToken,
        role: user.role,
      })
      
    );
connectSocket(accessToken)
    toast.success(`Welcome to JobPortal, ${user.name.split(" ")[0]}!`);
    navigate("/profile");
  },
  onError: (error) => {
    setErrorMsg(
      error?.response?.data?.message ||
        "OTP verification failed."
    );
  },
});
const { mutate: handleResendOtp, isPending: isResendingOtp } = useMutation({
  mutationFn: resendEmailVerificationOtp,
  onSuccess: (response) => {
    toast.success(response.message);
  },
  onError: (error) => {
    setErrorMsg(
      error?.response?.data?.message ||
        "Unable to resend OTP."
    );
  },
});

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!name || !email || !password) {
      setErrorMsg("All fields are required.");
      return;
    }

    if (password.length < 8) {
      setErrorMsg("Password must be at least 8 characters.");
      return;
    }

    // handleSignup({ name, email, password });
    if (!showOtpSection) {
  handleSignup({
    name,
    email,
    password,
  });
} else {
  if (otp.length !== 6) {
    setErrorMsg("Please enter a valid 6-digit OTP.");
    return;
  }

  handleVerifyOtp({
    email,
    otp,
    role: "user",
  });
}
  };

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
              Create your account
            </h1>
            <p style={{ fontSize: "14px", color: "#6b7280" }}>
              Start finding your next role today
            </p>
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
                style={{
                  color: "#ef4444",
                  marginTop: "1px",
                  flexShrink: 0,
                }}
              />
              <p style={{ fontSize: "13px", color: "#dc2626" }}>{errorMsg}</p>
            </div>
          )}

          {/* Form */}
          <form
            onSubmit={handleSubmit}
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "16px",
            }}
          >
            {/* Full name */}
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
                Full name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                style={inputStyle}
                onFocus={(e) => (e.target.style.borderColor = "#6b7280")}
                onBlur={(e) => (e.target.style.borderColor = "#d1d5db")}
                autoComplete="name"
                disabled={showOtpSection}
              />
            </div>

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
                disabled={showOtpSection}
              />
            </div>

            {/* Password */}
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
                Password{" "}
                <span style={{ color: "#9ca3af", fontWeight: 400 }}>
                  (min 8 characters)
                </span>
              </label>
              <div style={{ position: "relative" }}>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a strong password"
                  style={{ ...inputStyle, paddingRight: "40px" }}
                  onFocus={(e) => (e.target.style.borderColor = "#6b7280")}
                  onBlur={(e) => (e.target.style.borderColor = "#d1d5db")}
                  autoComplete="new-password"
                  disabled={showOtpSection}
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

              {/* Password strength bar */}
              {password && (
                <div style={{ marginTop: "8px" }}>
                  {/* 4 segment bar */}
                  <div
                    style={{
                      display: "flex",
                      gap: "4px",
                      marginBottom: "4px",
                    }}
                  >
                    {[1, 2, 3, 4].map((segment) => (
                      <div
                        key={segment}
                        style={{
                          flex: 1,
                          height: "3px",
                          borderRadius: "99px",
                          background:
                            segment <= strength.score
                              ? strength.color
                              : "#e5e7eb",
                          transition: "background 0.2s",
                        }}
                      />
                    ))}
                  </div>
                  {/* Label */}
                  {strength.label && (
                    <p
                      style={{
                        fontSize: "12px",
                        color: strength.color,
                      }}
                    >
                      {strength.label} password
                    </p>
                  )}
                </div>
              )}
            </div>
            {/* OTP Section */}
{showOtpSection && (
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
      Enter Verification OTP
    </label>

    <input
      type="text"
      value={otp}
      onChange={(e) => setOtp(e.target.value)}
      placeholder="Enter 6-digit OTP"
      maxLength={6}
      style={inputStyle}
    />

    <button
      type="button"
      onClick={() =>
        handleResendOtp({
          email,
          role: "user",
        })
      }
      style={{
        marginTop: "8px",
        background: "none",
        border: "none",
        color: "#2563eb",
        cursor: "pointer",
        padding: 0,
      }}
    >
      {isResendingOtp ? "Sending..." : "Resend OTP"}
    </button>
  </div>
)}

            {/* What you get section */}
            <div
              style={{
                background: "#f9fafb",
                borderRadius: "8px",
                padding: "12px 14px",
                display: "flex",
                flexDirection: "column",
                gap: "6px",
              }}
            >
              {[
                "Personalized job recommendations",
                "Apply to portal jobs in one click",
                "Track all your applications",
              ].map((benefit) => (
                <div
                  key={benefit}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                  }}
                >
                  <div
                    style={{
                      width: "16px",
                      height: "16px",
                      borderRadius: "50%",
                      background: "#dcfce7",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <IconCheck size={10} style={{ color: "#16a34a" }} />
                  </div>
                  <span style={{ fontSize: "12px", color: "#6b7280" }}>
                    {benefit}
                  </span>
                </div>
              ))}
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
                transition: "background 0.15s",
              }}
            >
              {/* {isPending ? "Creating account..." : "Create account"}
               */}
               {showOtpSection
  ? isVerifyingOtp
      ? "Verifying..."
      : "Verify OTP"
  : isPending
      ? "Sending OTP..."
      : "Send Verification OTP"}
            </button>
          </form>

          {/* Divider */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              margin: "20px 0",
            }}
          >
            <div style={{ flex: 1, height: "1px", background: "#f3f4f6" }} />
            <span style={{ fontSize: "12px", color: "#d1d5db" }}>or</span>
            <div style={{ flex: 1, height: "1px", background: "#f3f4f6" }} />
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
            Sign up with Google
          </a>

          {/* Links */}
          <p
            style={{
              textAlign: "center",
              fontSize: "13px",
              color: "#6b7280",
              marginBottom: "8px",
            }}
          >
            Already have an account?{" "}
            <Link
              to="/auth/login"
              style={{
                color: "#111827",
                fontWeight: 500,
                textDecoration: "none",
              }}
            >
              Sign in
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
              Register as recruiter →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default CandidateSignup;
