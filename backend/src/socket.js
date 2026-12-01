const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const { createClient } = require("redis");
const { pool } = require("./db");

function setupSocket(server) {
  const io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  const redis = createClient({ url: process.env.REDIS_URL });
  redis.connect().catch(console.error);

  // Auth middleware for sockets
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) return next(new Error("Authentication error"));

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = decoded;
      next();
    } catch (err) {
      next(new Error("Authentication error"));
    }
  });

  io.on("connection", async (socket) => {
    const username = socket.user.username;
    console.log(`${username} connected`);

    // Mark user online
    await redis.sAdd("online_users", username);
    io.emit("online_users", await redis.sMembers("online_users"));

    // Join room
    socket.on("join_room", async (room) => {
      socket.join(room);
      socket.room = room;

      // Load previous messages
      const result = await pool.query(
        "SELECT username, content, created_at FROM messages WHERE room = $1 ORDER BY created_at ASC LIMIT 100",
        [room]
      );
      socket.emit("previous_messages", result.rows);
    });

    // Send message
    socket.on("send_message", async ({ room, content }) => {
      if (!content?.trim()) return;

      await pool.query(
        "INSERT INTO messages (room, username, content) VALUES ($1, $2, $3)",
        [room, username, content]
      );

      io.to(room).emit("receive_message", {
        username,
        content,
        created_at: new Date(),
      });
    });

    // Typing indicator
    socket.on("typing", (room) => {
      socket.to(room).emit("user_typing", username);
    });

    socket.on("stop_typing", (room) => {
      socket.to(room).emit("user_stop_typing", username);
    });

    // Disconnect
    socket.on("disconnect", async () => {
      await redis.sRem("online_users", username);
      io.emit("online_users", await redis.sMembers("online_users"));
      console.log(`${username} disconnected`);
    });
  });

  return io;
}

module.exports = { setupSocket };
