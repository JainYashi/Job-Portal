import { socket } from "./socket"

export const connectSocket = (accessToken) => {
  if (!accessToken) return

  // Already connected
  if (socket.connected){
    console.log("✅ Socket already connected");
    return
  } 
console.log("Socket using token:", accessToken);
  socket.auth = {
    token: accessToken,
  }
console.log("Connecting socket...");
  socket.connect()
  //for debugging
  socket.on("connect", () => {
  console.log("🟢 Socket Connected:", socket.id);
});

socket.on("disconnect", (reason) => {
  console.log("🔴 Socket Disconnected:", reason);
});

socket.on("connect_error", (err) => {
  console.log("❌ Socket Error:", err.message);
});
}

export const disconnectSocket = () => {
  if (socket.connected) {
    console.log("Disconnecting socket...");
    socket.disconnect()
  }
}