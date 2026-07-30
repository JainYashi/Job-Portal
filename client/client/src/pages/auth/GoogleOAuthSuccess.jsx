import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { setCredentials } from "../../features/auth/authSlice";
import { getCurrentUser } from "../../services/auth.service";
import toast from "react-hot-toast";
import { connectSocket } from "../../socket/socketService";

const GoogleOAuthSuccess = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const handleGoogleOAuth = async () => {
      try {
        // Step 1: Get accessToken from URL query params
        const accessToken = searchParams.get("accessToken");

        if (!accessToken) {
          toast.error("No access token found. Please try again.");
          navigate("/auth/login");
          return;
        }

        // Step 2: Store accessToken in Redux temporarily
        // This allows axios interceptor to send it with /auth/me request
        dispatch(
          setCredentials({
            accessToken,
            user: null,
            role: null,
          }),
        );

        // Step 3: Call /auth/me endpoint to get authenticated user data
        const response = await getCurrentUser();

        // Step 4: Extract user data from response
        // Response format: { success, message, data: { user, recruiter, admin } }
        const { user, recruiter, admin } = response.data;
        const currentUser = user || recruiter || admin;

        if (!currentUser) {
          toast.error("Failed to retrieve user data.");
          navigate("/auth/login");
          return;
        }

        // Step 5: Dispatch complete credentials to Redux
        dispatch(
          setCredentials({
            user: currentUser,
            accessToken,
            role: currentUser.role,
          }),
        );
connectSocket(accessToken);
        // Step 6: Show success message
        toast.success(`Welcome, ${currentUser.name?.split(" ")[0]}!`);

        // Step 7: Navigate to appropriate dashboard based on role
        if (currentUser.role === "user") {
          navigate("/feed");
        } else if (currentUser.role === "recruiter") {
          navigate("/recruiter/dashboard");
        } else if (currentUser.role === "admin") {
          navigate("/admin/dashboard");
        }
      } catch (error) {
        const errorMsg =
          error?.response?.data?.message ||
          "OAuth login failed. Please try again.";
        toast.error(errorMsg);
        navigate("/auth/login");
      }
    };

    handleGoogleOAuth();
  }, [searchParams, dispatch, navigate]);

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
        <div
          style={{
            fontSize: "48px",
            marginBottom: "16px",
          }}
        >
          ⏳
        </div>
        <h2 style={{ marginBottom: "12px", color: "#111827" }}>
          Logging you in...
        </h2>
        <p style={{ color: "#6b7280", marginBottom: "24px" }}>
          Please wait while we complete your Google login.
        </p>
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: "8px",
            alignItems: "center",
          }}
        >
          <div
            style={{
              width: "8px",
              height: "8px",
              borderRadius: "50%",
              background: "#3b82f6",
              animation: "pulse 1.5s infinite",
            }}
          />
          <div
            style={{
              width: "8px",
              height: "8px",
              borderRadius: "50%",
              background: "#3b82f6",
              animation: "pulse 1.5s infinite 0.3s",
            }}
          />
          <div
            style={{
              width: "8px",
              height: "8px",
              borderRadius: "50%",
              background: "#3b82f6",
              animation: "pulse 1.5s infinite 0.6s",
            }}
          />
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% {
            opacity: 0.3;
          }
          50% {
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
};

export default GoogleOAuthSuccess;
