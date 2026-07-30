import mongoose from "mongoose"
import bcrypt from "bcryptjs"
import { ENV } from "../config/env.js"

// Inline admin model for seed script
// (avoids circular import issues)
const adminSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  role: { type: String, default: "admin" },
})

const Admin = mongoose.model("Admin", adminSchema)

const seedAdmin = async () => {
  try {
    await mongoose.connect(ENV.MONGODB_URI)
    console.log("✅ Connected to MongoDB")

    const existing = await Admin.findOne({ email: "admin@jobportal.com" })
    if (existing) {
      // console.log("⚠️  Admin already exists. Skipping.")
      process.exit(0)
    }

    const hashedPassword = await bcrypt.hash("Admin@12345", 12)
    await Admin.create({
      name: "Super Admin",
      email: "admin@jobportal.com",
      password: hashedPassword,
      role: "admin",
    })

    // console.log("✅ Admin created successfully")
    // console.log("   Email:    admin@jobportal.com")
    // console.log("   Password: Admin@12345")
    // console.log("   ⚠️  Change this password immediately after first login")
    process.exit(0)
  } catch (error) {
    console.error("❌ Seed failed:", error.message)
    process.exit(1)
  }
}

seedAdmin()