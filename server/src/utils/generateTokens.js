import jwt from "jsonwebtoken"
import { ENV } from "../config/env.js"

export const generateAccessToken = (payload) => {
  return jwt.sign(payload, ENV.ACCESS_TOKEN_SECRET, {
    expiresIn: ENV.ACCESS_TOKEN_EXPIRY,
  })
}

export const generateRefreshToken = (payload) => {
  return jwt.sign(payload, ENV.REFRESH_TOKEN_SECRET, {
    expiresIn: ENV.REFRESH_TOKEN_EXPIRY,
  })
}

// payload shape: { _id, role }
// call both together whenever you need to issue tokens
export const generateTokenPair = (user) => {
  const payload = { _id: user._id, role: user.role }
  return {
    accessToken: generateAccessToken(payload),
    refreshToken: generateRefreshToken(payload),
  }
}