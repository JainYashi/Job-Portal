import connectDB from "./src/config/db.js"
import { ENV } from "./src/config/env.js"
import app from "./src/app.js"
import { startExpireJob } from "./src/jobs/expireJobs.job.js"
import { startSyncJob } from "./src/jobs/syncExternalJobs.job.js"
import http from "http"
import { initializeSocket } from "./src/socket/socket.js"

// ── Global error handlers ──
// Catches any unhandled promise rejection anywhere in the app
process.on("unhandledRejection", (reason, promise) => {
  console.error("❌ Unhandled Rejection at:", promise)
  console.error("Reason:", reason)
})

// Catches any uncaught synchronous exception
process.on("uncaughtException", (error) => {
  console.error("❌ Uncaught Exception:", error.message)
  process.exit(1)
})

const startServer = async () => {
  // Connect to MongoDB first
  await connectDB()

  const server = http.createServer(app)
  initializeSocket(server)

server.listen(ENV.PORT, () => {
  console.log(`✅ Server running on port ${ENV.PORT}`)
  console.log(`🌍 Environment: ${ENV.NODE_ENV}`)
})

  // Start Express server
  // app.listen(ENV.PORT, () => {
  //   console.log(`✅ Server running on port ${ENV.PORT}`)
  //   console.log(`🌍 Environment: ${ENV.NODE_ENV}`)
  // })
  
  startExpireJob()
   startSyncJob()
}

startServer()