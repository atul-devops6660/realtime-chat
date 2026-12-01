const express = require("express");
const http = require("http");
const cors = require("cors");
const { initDB } = require("./db");
const authRoutes = require("./routes/auth");
const { setupSocket } = require("./socket");

const app = express();
const server = http.createServer(app);

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);

app.get("/", (req, res) => {
  res.send("Chat Backend is running");
});

const PORT = process.env.PORT || 4000;

async function start() {
  await initDB();
  setupSocket(server);

  server.listen(PORT, () => {
    console.log(`Backend running on port ${PORT}`);
  });
}

start();
