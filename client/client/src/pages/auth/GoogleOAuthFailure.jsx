import { Link } from "react-router-dom";
import { IconAlertCircle, IconArrowLeft } from "@tabler/icons-react";

const GoogleOAuthFailure = () => {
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
          textAlign: "center",
          background: "white",
          padding: "40px",
          borderRadius: "12px",
          boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
          maxWidth: "400px",
          width: "100%",
        }}
      >
        {/* Error Icon */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: "64px",
            height: "64px",
            borderRadius: "50%",
            background: "#fee2e2",
            marginBottom: "24px",
          }}
        >
          <IconAlertCircle size={32} color="#dc2626" />
        </div>

        {/* Error Heading */}
        <h2
          style={{
            marginBottom: "12px",
            color: "#111827",
            fontSize: "24px",
            fontWeight: "600",
          }}
        >
          Login Failed
        </h2>

        {/* Error Message */}
        <p
          style={{
            color: "#6b7280",
            marginBottom: "8px",
            fontSize: "14px",
            lineHeight: "1.6",
          }}
        >
          We encountered an error during your Google login. This could be due
          to:
        </p>

        {/* Error reasons list */}
        <ul
          style={{
            textAlign: "left",
            color: "#6b7280",
            marginBottom: "24px",
            fontSize: "14px",
            lineHeight: "1.8",
            paddingLeft: "20px",
          }}
        >
          <li>Incorrect Google account permissions</li>
          <li>Session expired - please try again</li>
          <li>Email already registered with another role</li>
          <li>Network connection issue</li>
        </ul>

        {/* Back to Login Button */}
        <Link
          to="/auth/login"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            padding: "12px 24px",
            background: "#3b82f6",
            color: "white",
            textDecoration: "none",
            borderRadius: "8px",
            fontSize: "14px",
            fontWeight: "500",
            border: "none",
            cursor: "pointer",
            transition: "background-color 0.15s",
          }}
          onMouseEnter={(e) => (e.target.style.background = "#2563eb")}
          onMouseLeave={(e) => (e.target.style.background = "#3b82f6")}
        >
          <IconArrowLeft size={18} />
          Back to Login
        </Link>

        {/* Support Info */}
        <p
          style={{
            marginTop: "24px",
            color: "#9ca3af",
            fontSize: "13px",
            lineHeight: "1.6",
          }}
        >
          If the problem persists, please contact support or try logging in with
          your email and password.
        </p>
      </div>
    </div>
  );
};

export default GoogleOAuthFailure;
