import jwt from "jsonwebtoken";
import { ENV } from "../config/env.js";
import User from "../models/user.model.js";
import Recruiter from "../models/recruiter.model.js";
import mongoose from "mongoose";

const Admin =
  mongoose.models.Admin ||
  mongoose.model(
    "Admin",
    new mongoose.Schema({
      name: String,
      email: String,
      password: { type: String, select: false },
      role: { type: String, default: "admin" },
      refreshToken: { type: String, select: false },
    })
  );

export const socketAuth = async (socket, next) => {
  try {
    const token = socket.handshake.auth.token;

    if (!token) {
      return next(new Error("Authentication required"));
    }

    const decoded = jwt.verify(token, ENV.ACCESS_TOKEN_SECRET);

    const { _id, role } = decoded;

    let currentUser;

    if (role === "user") {
      currentUser = await User.findById(_id);

      if (!currentUser || currentUser.isBlocked) {
        return next(new Error("Unauthorized"));
      }
    } else if (role === "recruiter") {
      currentUser = await Recruiter.findById(_id);

      if (!currentUser || currentUser.status === "suspended") {
        return next(new Error("Unauthorized"));
      }
    } else if (role === "admin") {
      currentUser = await Admin.findById(_id);

      if (!currentUser) {
        return next(new Error("Unauthorized"));
      }
    } else {
      return next(new Error("Unauthorized"));
    }

    socket.user = currentUser;
    socket.role = role;

    next();
  } catch (error) {
    console.log("Socket auth error:");
  console.log(error.name);
  console.log(error.message);
    next(new Error("Authentication failed"));
  }
};