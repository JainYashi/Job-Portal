import { Server } from "socket.io"
import { ENV } from "../config/env.js"
import { socketAuth } from "./socketAuth.js";

let io

export const initializeSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: ENV.CLIENT_URL,
      credentials: true,
    },
  })
  console.log("✅ Socket.IO initialized");
  io.use(socketAuth);

  io.on("connection", (socket) => {
   
console.log("Socket ID:", socket.id);
console.log("User ID:", socket.user._id.toString());
console.log("Role:", socket.role);

const roomId = socket.user._id.toString();

socket.join(roomId);

console.log(`Joined personal room: ${roomId}`);

// Admin joins a shared room
if (socket.role === "admin") {
  socket.join("admin");
  console.log("Joined admin room");
}

console.log("Current Rooms:", socket.rooms);

    socket.on("disconnect", () => {
      console.log("Client Disconnected:", socket.id)
    })
  })

  return io
}

export const getIO = () => {
  if (!io) {
    throw new Error("Socket.io not initialized")
  }

  return io
}