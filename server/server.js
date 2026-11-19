const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
require("dotenv").config();
const chatRoutes = require("./routes/chatRoutes");

const adminRoutes = require("./routes/adminRoutes");

const mongoose = require("mongoose");
const Trip = require("./models/Trip");

const connectDB = require("./config/db");

const aiRoutes = require("./routes/aiRoutes");
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const tripRoutes = require("./routes/tripRoutes");
const expenseRoutes = require("./routes/expenseRoutes");
const joinRequestRoutes = require("./routes/joinRequestRoutes");

const app = express();
const httpServer = http.createServer(app);

const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors());
app.use(express.json());

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/trips", tripRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api", joinRequestRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/admin", adminRoutes);

// Home route
app.get("/", (req, res) => {
  res.send("TravelCircle AI API is running 🚀");
});

// Socket.IO setup
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});
app.set("io", io);

// Authenticate every socket connection using the existing JWT
io.use((socket, next) => {
  try {
    const token = socket.handshake.auth?.token;

    if (!token) {
      return next(new Error("Authentication required"));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    socket.userId = String(decoded.userId || decoded.id || decoded._id || "");

    if (!socket.userId) {
      return next(new Error("Invalid user token"));
    }

    next();
  } catch (error) {
    next(new Error("Invalid or expired token"));
  }
});

io.on("connection", (socket) => {
  console.log("Authenticated chat socket connected:", socket.id);

  // Join a trip's private chat room
  socket.on("chat:join", async ({ tripId } = {}, callback) => {
    try {
      if (!tripId || !mongoose.isValidObjectId(tripId)) {
        return callback?.({ ok: false, message: "Invalid trip ID" });
      }

      const trip = await Trip.findById(tripId).select("creator members");

      if (!trip) {
        return callback?.({ ok: false, message: "Trip not found" });
      }

      const userId = String(socket.userId);

      const isCreator = String(trip.creator) === userId;
      const isMember = trip.members.some((member) => String(member) === userId);

      if (!isCreator && !isMember) {
        return callback?.({
          ok: false,
          message: "Only trip members can join this chat",
        });
      }

      await socket.join(`trip:${tripId}`);

      callback?.({ ok: true, message: "Joined trip chat" });
    } catch (error) {
      console.error("Chat room join error:", error);
      callback?.({ ok: false, message: "Could not join trip chat" });
    }
  });

  // Leave a trip's chat room
  socket.on("chat:leave", async ({ tripId } = {}) => {
    if (tripId && mongoose.isValidObjectId(tripId)) {
      await socket.leave(`trip:${tripId}`);
    }
  });

  socket.on("disconnect", () => {
    console.log("Chat socket disconnected:", socket.id);
  });
});

// Connect database and start HTTP + Socket.IO server
const startServer = async () => {
  try {
    await connectDB();

    httpServer.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log("Socket.IO is ready");
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();

module.exports = { app, io, httpServer };
