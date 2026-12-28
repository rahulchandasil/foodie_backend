const mongoose = require("mongoose");

async function connectDB() {
  if (!process.env.MONGODB_URL) {
    throw new Error("MONGODB_URL is not defined in environment variables.");
  }

  mongoose.set("strictQuery", true);

  await mongoose.connect(process.env.MONGODB_URL, {
    maxPoolSize: 20,
    serverSelectionTimeoutMS: 10000,
  });

  console.log("MongoDB connected successfully");
}

module.exports = connectDB;
