const app = require("./app");
const http = require("http");
const { Server } = require("socket.io");
const seatController = require("./controllers/seatController");

const server = http.createServer(app);

// Setup Socket.io
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

// Store io instance in app globally
app.set("io", io);
global.io = io; // optional, for seatController access

io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  // Join a show room for real-time updates
  socket.on("join-show", (showId) => {
    socket.join(`show-${showId}`);
    console.log(`Client ${socket.id} joined show ${showId}`);
  });

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

// Periodic cleanup of expired holds (every 10 seconds)
setInterval(async () => {
  try {
    await seatController.cleanupExpiredHolds(io);
  } catch (error) {
    console.error("Error cleaning expired holds:", error);
  }
}, 10000); // Run every 10 seconds

server.listen(5000, () => console.log("✅ Server running on port 5000"));
