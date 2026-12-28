try {
  require("dotenv").config();
} catch {
  // Production hosts inject environment variables directly.
}

if (!process.env.JWT_SECRET) {
  console.error("FATAL ERROR: JWT_SECRET is not defined.");
  process.exit(1);
}

const mongoose = require("mongoose");
const app = require("./app.js");
const connectDB = require("./src/config/db.js");

const port = process.env.PORT || 3200;
let server;

async function startServer() {
  try {
    await connectDB();
    server = app.listen(port, () => {
      console.log(`Foodie API running on port ${port}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err.message);
    process.exit(1);
  }
}

function shutdown(signal) {
  console.log(`${signal} received. Shutting down gracefully...`);
  if (server) {
    server.close(async () => {
      await mongoose.connection.close();
      console.log("HTTP server and MongoDB connection closed.");
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

startServer();
