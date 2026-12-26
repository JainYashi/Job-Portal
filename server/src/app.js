import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import passport from "passport";
import "./config/passport.js";
import { ENV } from "./config/env.js";
import { errorMiddleware } from "./middleware/error.middleware.js";
import authRoutes from "./modules/auth/auth.routes.js";
import jobRoutes from "./modules/job/job.routes.js";
import applicationRoutes from "./modules/application/application.routes.js";
import recruiterRoutes from "./modules/recruiter/recruiter.routes.js";
import userRoutes from "./modules/user/user.routes.js";
import savedJobRoutes from "./modules/savedJob/savedJob.routes.js";
import notificationRoutes from "./modules/notification/notification.routes.js";
import adminRoutes from "./modules/admin/admin.routes.js";
const app = express();
app.set("trust proxy", 1);
// Security
app.use(helmet());
app.use(
  cors({
    origin: ENV.CLIENT_URL,
    credentials: true, // allows cookies (refresh token)
  }),
);

// Rate limiting — 100 requests per 15 minutes per IP
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: "Too many requests. Please try again later.",
  }),
);

// Body parsing
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(passport.initialize());

// Health check — always useful
app.get("/api/v1/health", (req, res) => {
  res.json({ success: true, message: "Server is running" });
});

// ─── Routes  ───
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/jobs", jobRoutes);
app.use("/api/v1/applications", applicationRoutes);
app.use("/api/v1/recruiter", recruiterRoutes);
app.use("/api/v1/user", userRoutes);
app.use("/api/v1/saved", savedJobRoutes);
app.use("/api/v1/notifications", notificationRoutes);
app.use("/api/v1/admin", adminRoutes);
// Catches any request to a route that doesn't exist
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
});

// Global error handler — must be last
app.use(errorMiddleware);

export default app;
