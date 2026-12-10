require("dotenv").config();
const http = require("http");
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const app = require("./app");
const connectDB = require("./config/database");
const PORT = process.env.PORT || 3000;
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: ["http://localhost:5173", "https://talk-x-guftguu.vercel.app"],
    credentials: true,
  },
});

app.set("io", io);

io.use((socket, next) => {
  try {
    const cookieHeader = socket.handshake.headers.cookie || "";
    const cookies = Object.fromEntries(
      cookieHeader
        .split(";")
        .map((c) => c.trim().split("="))
        .filter(([k]) => k)
    );

    const token = cookies.token;
    if (!token) return next(new Error("Authentication required"));

    const info = jwt.verify(token, process.env.JWT_SECRET);
    socket.userId = String(info.user);
    next();
  } catch (error) {
    console.log("[0!] socket auth failed:", error.name, "-", error.message);
    next(new Error("Invalid or expired token"));
  }
});

io.on("connection", (socket) => {
  socket.join(`user:${socket.userId}`);

  socket.on("join-conversation", (conversationId) => {
    socket.join(conversationId);
  });
  socket.on("leave-conversation", (conversationId) => {
    socket.leave(conversationId);
  });
});

async function startServer() {
  await connectDB();
  server.listen(PORT, () => {
    console.log(`server running on port ${PORT}`);
  });
}

startServer();
