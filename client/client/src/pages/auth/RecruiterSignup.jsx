import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useMutation } from "@tanstack/react-query"
import { useDispatch } from "react-redux"
import {
  IconBriefcase,
  IconEye,
  IconEyeOff,
  IconAlertCircle,
  IconCheck,
  IconClock,
  IconUpload,
  IconX,
} from "@tabler/icons-react"
import { setCredentials } from "../../features/auth/authSlice"
import { recruiterSignup,verifyEmailOtp,resendEmailVerificationOtp } from "../../services/auth.service"
import toast from "react-hot-toast"
import { connectSocket } from "../../socket/socketService"

// ── Shared styles ──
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
}

const labelStyle = {
  display: "block",
  fontSize: "13px",
  fontWeight: 500,
  color: "#374151",
  marginBottom: "6px",
}

const RecruiterSignup = () => {
  const navigate = useNavigate()
  const dispatch = useDispatch()

  // ── Step state ──
  const [step, setStep] = useState(1)

  // ── Step 1 fields ──
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)

  // ── Step 2 fields ──
  const [companyName, setCompanyName] = useState("")
  const [companyWebsite, setCompanyWebsite] = useState("")
  const [designation, setDesignation] = useState("")
  const [linkedin, setLinkedin] = useState("")
  const [idProofFile, setIdProofFile] = useState(null)

  // ── UI state ──
  const [errorMsg, setErrorMsg] = useState("")
  const [result, setResult] = useState(null) // "approved" | "pending"
  const [otp, setOtp] = useState("")
const [showOtpSection, setShowOtpSection] = useState(false)

  // ── Step 1 validation ──
  const validateStep1 = () => {
    if (!name.trim()) {
      setErrorMsg("Full name is required.")
      return false
    }
    if (!email.trim()) {
      setErrorMsg("Work email is required.")
      return false
    }
    if (password.length < 8) {
      setErrorMsg("Password must be at least 8 characters.")
      return false
    }
    return true
  }

  // ── Move to step 2 ──
  const handleNextStep = (e) => {
    e.preventDefault()
    setErrorMsg("")
    if (validateStep1()) setStep(2)
  }

  // ── Signup mutation ──
  const { mutate: handleSignup, isPending } = useMutation({
    mutationFn: recruiterSignup,
    // onSuccess: (response) => {
    //   const { recruiter, accessToken, autoApproved } = response.data

    //   dispatch(
    //     setCredentials({
    //       user: recruiter,
    //       accessToken,
    //       role: recruiter.role,
    //     })
    //   )

    //   // Show result screen instead of redirecting immediately
    //   setResult(autoApproved ? "approved" : "pending")
    // },
    onSuccess: () => {
  toast.success("OTP sent to your work email.")
  setShowOtpSection(true)
},
    onError: (error) => {
      const msg =
        error?.response?.data?.message ||
        "Something went wrong. Please try again."
      setErrorMsg(msg)
    },
  })
  //verify otp
  const {
  mutate: handleVerifyOtp,
  isPending: isVerifyingOtp,
} = useMutation({
  mutationFn: verifyEmailOtp,

  onSuccess: (response) => {
    const { recruiter, accessToken } = response.data

    // Auto approved recruiter
    if (accessToken) {
      dispatch(
        setCredentials({
          user: recruiter,
          accessToken,
          role: recruiter.role,
        })
      )
connectSocket(accessToken)
      setResult("approved")
      return
    }

    // Pending recruiter
    setResult("pending")
  },

  onError: (error) => {
    setErrorMsg(
      error?.response?.data?.message ||
      "OTP verification failed."
    )
  },
})
//resend otp
const {
  mutate: handleResendOtp,
  isPending: isResendingOtp,
} = useMutation({
  mutationFn: resendEmailVerificationOtp,

  onSuccess: (response) => {
    toast.success(response.message)
  },

  onError: (error) => {
    setErrorMsg(
      error?.response?.data?.message ||
      "Unable to resend OTP."
    )
  },
})

  // ── Step 2 submit ──
  const handleSubmit = (e) => {
    e.preventDefault()
    setErrorMsg("")

    if (!companyName.trim()) {
      setErrorMsg("Company name is required.")
      return
    }
    if (!companyWebsite.trim()) {
      setErrorMsg("Company website is required.")
      return
    }
    if (!designation.trim()) {
      setErrorMsg("Your designation is required.")
      return
    }

    // Build FormData — required because idProof is a file
    const formData = new FormData()
    formData.append("name", name)
    formData.append("email", email)
    formData.append("password", password)
    formData.append("companyName", companyName)
    formData.append("companyWebsite", companyWebsite)
    formData.append("designation", designation)
    if (linkedin) formData.append("linkedin", linkedin)
    if (idProofFile) formData.append("idProof", idProofFile)

    // handleSignup(formData)
    if (!showOtpSection) {
  handleSignup(formData)
} else {
  if (otp.length !== 6) {
    setErrorMsg("Please enter a valid 6-digit OTP.")
    return
  }

  handleVerifyOtp({
    email,
    otp,
    role: "recruiter",
  })
}
  }

  // ── Result screens ──
  if (result === "approved") {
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
        <div
          style={{
            width: "100%",
            maxWidth: "420px",
            background: "white",
            border: "1px solid #e5e7eb",
            borderRadius: "16px",
            padding: "40px 32px",
            boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
            textAlign: "center",
          }}
        >
          {/* Success icon */}
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "50%",
              background: "#dcfce7",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 20px",
            }}
          >
            <IconCheck size={28} style={{ color: "#16a34a" }} />
          </div>

          <h2
            style={{
              fontSize: "20px",
              fontWeight: 600,
              color: "#111827",
              marginBottom: "8px",
            }}
          >
            Account approved!
          </h2>
          <p
            style={{
              fontSize: "14px",
              color: "#6b7280",
              lineHeight: "1.6",
              marginBottom: "24px",
            }}
          >
            Your company email was verified successfully. You can now post
            jobs and manage applications.
          </p>
          <button
            onClick={() => navigate("/recruiter/dashboard")}
            style={{
              width: "100%",
              background: "#111827",
              color: "white",
              padding: "11px",
              borderRadius: "8px",
              fontSize: "14px",
              fontWeight: 500,
              border: "none",
              cursor: "pointer",
            }}
          >
            Go to dashboard
          </button>
        </div>
      </div>
    )
  }

  if (result === "pending") {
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
        <div
          style={{
            width: "100%",
            maxWidth: "420px",
            background: "white",
            border: "1px solid #e5e7eb",
            borderRadius: "16px",
            padding: "40px 32px",
            boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
            textAlign: "center",
          }}
        >
          {/* Pending icon */}
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "50%",
              background: "#fef9c3",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 20px",
            }}
          >
            <IconClock size={28} style={{ color: "#ca8a04" }} />
          </div>

          <h2
            style={{
              fontSize: "20px",
              fontWeight: 600,
              color: "#111827",
              marginBottom: "8px",
            }}
          >
            Application submitted
          </h2>
          <p
            style={{
              fontSize: "14px",
              color: "#6b7280",
              lineHeight: "1.6",
              marginBottom: "24px",
            }}
          >
            Our team will review your details and get back to you within 24
            hours. You'll receive a notification once approved.
          </p>
          <button
            onClick={() => navigate("/jobs")}
            style={{
              width: "100%",
              background: "white",
              color: "#111827",
              padding: "11px",
              borderRadius: "8px",
              fontSize: "14px",
              fontWeight: 500,
              border: "1px solid #d1d5db",
              cursor: "pointer",
            }}
          >
            Browse jobs while you wait
          </button>
        </div>
      </div>
    )
  }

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
      <div style={{ width: "100%", maxWidth: "480px" }}>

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
              Post jobs for free
            </h1>
            <p style={{ fontSize: "14px", color: "#6b7280" }}>
              Register your company and start hiring
            </p>
          </div>

          {/* Step indicator */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              marginBottom: "28px",
            }}
          >
            {/* Step 1 */}
            <div style={{ textAlign: "center", flex: 1 }}>
              <div
                style={{
                  width: "28px",
                  height: "28px",
                  borderRadius: "50%",
                  background: "#111827",
                  color: "white",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "12px",
                  fontWeight: 500,
                  margin: "0 auto 4px",
                }}
              >
                {step > 1 ? <IconCheck size={14} /> : "1"}
              </div>
              <div
                style={{
                  fontSize: "11px",
                  color: "#111827",
                  fontWeight: 500,
                }}
              >
                Your info
              </div>
            </div>

            {/* Connector line */}
            <div
              style={{
                flex: 2,
                height: "1px",
                background: step > 1 ? "#111827" : "#e5e7eb",
                marginBottom: "18px",
                transition: "background 0.3s",
              }}
            />

            {/* Step 2 */}
            <div style={{ textAlign: "center", flex: 1 }}>
              <div
                style={{
                  width: "28px",
                  height: "28px",
                  borderRadius: "50%",
                  background: step === 2 ? "#111827" : "white",
                  color: step === 2 ? "white" : "#9ca3af",
                  border:
                    step === 2 ? "none" : "1px solid #d1d5db",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "12px",
                  fontWeight: 500,
                  margin: "0 auto 4px",
                  transition: "all 0.3s",
                }}
              >
                2
              </div>
              <div
                style={{
                  fontSize: "11px",
                  color: step === 2 ? "#111827" : "#9ca3af",
                }}
              >
                Company
              </div>
            </div>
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
              <p style={{ fontSize: "13px", color: "#dc2626" }}>
                {errorMsg}
              </p>
            </div>
          )}

          {/* ── STEP 1 FORM ── */}
          {step === 1 && (
            <form
              onSubmit={handleNextStep}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "16px",
              }}
            >
              {/* Name */}
              <div>
                <label style={labelStyle}>Full name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jane Smith"
                  style={inputStyle}
                  onFocus={(e) => (e.target.style.borderColor = "#6b7280")}
                  onBlur={(e) => (e.target.style.borderColor = "#d1d5db")}
                  autoComplete="name"
                  disabled={showOtpSection}
                />
              </div>

              {/* Work email */}
              <div>
                <label style={labelStyle}>
                  Work email{" "}
                  <span
                    style={{ color: "#9ca3af", fontWeight: 400 }}
                  >
                    (use your company email)
                  </span>
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="jane@yourcompany.com"
                  style={inputStyle}
                  onFocus={(e) => (e.target.style.borderColor = "#6b7280")}
                  onBlur={(e) => (e.target.style.borderColor = "#d1d5db")}
                  autoComplete="email"
                  disabled={showOtpSection}
                />
              </div>

              {/* Password */}
              <div>
                <label style={labelStyle}>Password</label>
                <div style={{ position: "relative" }}>
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 8 characters"
                    style={{ ...inputStyle, paddingRight: "40px" }}
                    onFocus={(e) =>
                      (e.target.style.borderColor = "#6b7280")
                    }
                    onBlur={(e) =>
                      (e.target.style.borderColor = "#d1d5db")
                    }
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
              </div>

              <button
                type="submit"
                style={{
                  width: "100%",
                  background: "#111827",
                  color: "white",
                  padding: "11px",
                  borderRadius: "8px",
                  fontSize: "14px",
                  fontWeight: 500,
                  border: "none",
                  cursor: "pointer",
                  marginTop: "4px",
                }}
              >
                Continue to company details →
              </button>
            </form>
          )}

          {/* ── STEP 2 FORM ── */}
          {step === 2 && (
            <form
              onSubmit={handleSubmit}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "16px",
              }}
            >
              {/* Company name + website — side by side */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <div>
                  <label style={labelStyle}>Company name</label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Acme Corp"
                    style={inputStyle}
                    onFocus={(e) => (e.target.style.borderColor = "#6b7280")}
                    onBlur={(e) => (e.target.style.borderColor = "#d1d5db")}
                    disabled={showOtpSection}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Company website</label>
                  <input
                    type="url"
                    value={companyWebsite}
                    onChange={(e) => setCompanyWebsite(e.target.value)}
                    placeholder="https://acme.com"
                    style={inputStyle}
                    onFocus={(e) => (e.target.style.borderColor = "#6b7280")}
                    onBlur={(e) => (e.target.style.borderColor = "#d1d5db")}
                    disabled={showOtpSection}
                  />
                </div>
              </div>

              {/* Designation */}
              <div>
                <label style={labelStyle}>Your designation</label>
                <input
                  type="text"
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  placeholder="e.g. HR Manager, Talent Acquisition"
                  style={inputStyle}
                  onFocus={(e) => (e.target.style.borderColor = "#6b7280")}
                  onBlur={(e) => (e.target.style.borderColor = "#d1d5db")}
                  disabled={showOtpSection}
                />
              </div>

              {/* LinkedIn — optional */}
              <div>
                <label style={labelStyle}>
                  LinkedIn profile{" "}
                  <span style={{ color: "#9ca3af", fontWeight: 400 }}>
                    (optional)
                  </span>
                </label>
                <input
                  type="url"
                  value={linkedin}
                  onChange={(e) => setLinkedin(e.target.value)}
                  placeholder="https://linkedin.com/in/yourprofile"
                  style={inputStyle}
                  onFocus={(e) => (e.target.style.borderColor = "#6b7280")}
                  onBlur={(e) => (e.target.style.borderColor = "#d1d5db")}
                  disabled={showOtpSection}
                />
              </div>

              {/* ID Proof upload — optional */}
              <div>
                <label style={labelStyle}>
                  ID proof{" "}
                  <span style={{ color: "#9ca3af", fontWeight: 400 }}>
                    (optional — helps faster approval)
                  </span>
                </label>

                {idProofFile ? (
                  // File selected — show name + remove button
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      border: "1px solid #d1d5db",
                      borderRadius: "8px",
                      padding: "10px 12px",
                      background: "#f9fafb",
                    }}
                  >
                    <span
                      style={{ fontSize: "13px", color: "#374151" }}
                    >
                      {idProofFile.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => setIdProofFile(null)}
                      style={{
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        color: "#9ca3af",
                        display: "flex",
                        alignItems: "center",
                      }}
                    >
                      <IconX size={16} />
                    </button>
                  </div>
                ) : (
                  // Upload zone
                  <label
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      border: "1px dashed #d1d5db",
                      borderRadius: "8px",
                      padding: "20px",
                      cursor: "pointer",
                      gap: "6px",
                    }}
                  >
                    <IconUpload size={20} style={{ color: "#9ca3af" }} />
                    <span style={{ fontSize: "13px", color: "#6b7280" }}>
                      Click to upload
                    </span>
                    <span style={{ fontSize: "11px", color: "#9ca3af" }}>
                      PDF, JPG, PNG · max 5MB
                    </span>
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(e) =>
                        setIdProofFile(e.target.files[0] || null)
                      }
                      style={{ display: "none" }}
                      disabled={showOtpSection}
                    />
                  </label>
                )}
              </div>

              {/* Auto approval info */}
              <div
                style={{
                  display: "flex",
                  gap: "8px",
                  background: "#eff6ff",
                  border: "1px solid #bfdbfe",
                  borderRadius: "8px",
                  padding: "10px 12px",
                }}
              >
                <span style={{ fontSize: "16px", flexShrink: 0 }}>
                  ℹ️
                </span>
                <p style={{ fontSize: "12px", color: "#1d4ed8", lineHeight: "1.5" }}>
                  Verify your work email to continue. If your work email domain matches your company website, your account will be approved automatically. Otherwise, your application will be sent for manual review.
                </p>
              </div>

              {showOtpSection && (
  <div
    style={{
      display: "flex",
      flexDirection: "column",
      gap: "10px",
    }}
  >
    <p
      style={{
        fontSize: "13px",
        color: "#6b7280",
      }}
    >
      We've sent a verification code to <strong>{email}</strong>.
    </p>

    <div>
      <label style={labelStyle}>
        Verification OTP
      </label>

      <input
        type="text"
        value={otp}
        onChange={(e) => setOtp(e.target.value)}
        maxLength={6}
        placeholder="Enter 6-digit OTP"
        style={inputStyle}
      />
    </div>

    <button
      type="button"
      onClick={() =>
        handleResendOtp({
          email,
          role: "recruiter",
        })
      }
      style={{
        alignSelf: "flex-start",
        background: "none",
        border: "none",
        color: "#2563eb",
        cursor: "pointer",
        padding: 0,
      }}
    >
      {isResendingOtp
        ? "Sending..."
        : "Resend OTP"}
    </button>
  </div>
)}

              {/* Buttons */}
              <div
                style={{
                  display: "flex",
                  gap: "10px",
                  marginTop: "4px",
                }}
              >
                <button
                  type="button"
                  disabled={showOtpSection}
                  onClick={() => {
                    setStep(1)
                    setErrorMsg("")
                  }}
                  style={{
                    flex: 1,
                    background: "white",
                    color: "#374151",
                    padding: "11px",
                    borderRadius: "8px",
                    fontSize: "14px",
                    fontWeight: 500,
                    border: "1px solid #d1d5db",
                    // cursor: "pointer",
                    cursor: showOtpSection
    ? "not-allowed"
    : "pointer"
                  }}
                >
                  ← Back
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  style={{
                    flex: 2,
                    background: isPending ? "#4b5563" : "#111827",
                    color: "white",
                    padding: "11px",
                    borderRadius: "8px",
                    fontSize: "14px",
                    fontWeight: 500,
                    border: "none",
                    cursor: isPending ? "not-allowed" : "pointer",
                  }}
                >
                  {/* {isPending ? "Submitting..." : "Submit application"} */}
                 { showOtpSection
  ? isVerifyingOtp
      ? "Verifying..."
      : "Verify OTP"
  : isPending
      ? "Sending OTP..."
      : "Send Verification OTP"}
                </button>
              </div>
            </form>
          )}

          {/* Sign in link */}
          <p
            style={{
              textAlign: "center",
              fontSize: "13px",
              color: "#6b7280",
              marginTop: "20px",
            }}
          >
            Already registered?{" "}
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
        </div>
      </div>
    </div>
  )
}

export default RecruiterSignup