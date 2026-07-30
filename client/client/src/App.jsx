import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
} from "react-router-dom";
import { Toaster } from "react-hot-toast";
import ProtectedRoute from "./components/layout/ProtectedRoute";

// Public pages
import Landing from "./pages/public/Landing";
import AllJobs from "./pages/public/AllJobs";
import JobDetail from "./pages/public/JobDetail";

// Auth pages
import Login from "./pages/auth/Login";
import CandidateSignup from "./pages/auth/CandidateSignup";
import RecruiterSignup from "./pages/auth/RecruiterSignup";
import GoogleOAuthSuccess from "./pages/auth/GoogleOAuthSuccess";
import GoogleOAuthFailure from "./pages/auth/GoogleOAuthFailure";

// Candidate pages
import Feed from "./pages/candidate/Feed";
import SavedJobs from "./pages/candidate/SavedJobs";
import Applications from "./pages/candidate/Applications";
import Profile from "./pages/candidate/Profile";
import Notifications from "./pages/candidate/Notifications";

// Recruiter pages
import RecruiterDashboard from "./pages/recruiter/Dashboard";
import MyJobs from "./pages/recruiter/MyJobs";
import PostJob from "./pages/recruiter/PostJob";
import EditJob from "./pages/recruiter/EditJob";
import Applicants from "./pages/recruiter/Applicants";

// Admin pages
import AdminDashboard from "./pages/admin/Dashboard";
import AdminRecruiters from "./pages/admin/Recruiters";
import AdminJobs from "./pages/admin/Jobs";
import AdminUsers from "./pages/admin/Users";
import AdminReports from "./pages/admin/Reports";

import Navbar from "./components/layout/Navbar";
import SocketEvents from "./components/realtime/SocketEvents";

const App = () => {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            fontSize: "13px",
          },
        }}
      />
       <SocketEvents />
      <Navbar />
      <main>
        <Routes>
          {/* ── Public routes ── */}
          <Route path="/" element={<Landing />} />
          <Route path="/jobs" element={<AllJobs />} />
          <Route path="/jobs/:id" element={<JobDetail />} />

          {/* ── Auth routes ── */}
          <Route path="/auth/login" element={<Login />} />
          <Route path="/auth/signup" element={<CandidateSignup />} />
          <Route path="/auth/recruiter/signup" element={<RecruiterSignup />} />
          <Route path="/auth/google/success" element={<GoogleOAuthSuccess />} />
          <Route path="/auth/google/failure" element={<GoogleOAuthFailure />} />
          {/* ── Shared authenticated routes (any logged in role) ── */}
          <Route element={<ProtectedRoute />}>
            <Route path="/notifications" element={<Notifications />} />
          </Route>

          {/* ── Candidate routes ── */}
          <Route element={<ProtectedRoute role="user" />}>
            <Route path="/feed" element={<Feed />} />
            <Route path="/saved" element={<SavedJobs />} />
            <Route path="/applications" element={<Applications />} />
            <Route path="/profile" element={<Profile />} />
            {/* <Route path="/notifications" element={<Notifications />} /> */}
          </Route>

          {/* ── Recruiter routes ── */}
          <Route element={<ProtectedRoute role="recruiter" />}>
            <Route
              path="/recruiter/dashboard"
              element={<RecruiterDashboard />}
            />
            <Route path="/recruiter/jobs" element={<MyJobs />} />
            <Route path="/recruiter/jobs/new" element={<PostJob />} />
            <Route path="/recruiter/jobs/:id/edit" element={<EditJob />} />
            <Route
              path="/recruiter/jobs/:id/applicants"
              element={<Applicants />}
            />
          </Route>

          {/* ── Admin routes ── */}
          <Route element={<ProtectedRoute role="admin" />}>
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/recruiters" element={<AdminRecruiters />} />
            <Route path="/admin/jobs" element={<AdminJobs />} />
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/reports" element={<AdminReports />} />
          </Route>

          {/* Catch all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
};

export default App;
