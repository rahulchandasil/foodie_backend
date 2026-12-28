const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const compression = require("compression");
const { rateLimit } = require("express-rate-limit");

const app = express();

const authRouter = require("./src/routes/auth.Route.js");
const foodRouter = require("./src/routes/food.Route.js");
const cartRouter = require("./src/routes/cart.Route.js");
const orderRouter = require("./src/routes/order.Route.js");
const errorHandler = require("./src/middleware/error.middleware.js");

// Trust reverse proxy (Render, Railway, etc.) for accurate rate limiting IPs
app.set("trust proxy", 1);

// Security & performance middleware
app.use(helmet());
app.use(compression());
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

const allowedOrigins = [
  "http://localhost:4000",
  "http://localhost:5173",
  "https://foodie-frontend-iota-plum.vercel.app",
  ...(process.env.FRONTEND_URL ? process.env.FRONTEND_URL.split(",").map((u) => u.trim()) : []),
].filter(Boolean);

app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests with no origin (Postman, curl, mobile apps)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);

// Rate limiting to protect auth endpoints from brute force
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many authentication requests. Please try again later.",
  },
});

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
});

app.use("/api", apiLimiter);

// Health check endpoint (great for uptime monitors & zero-downtime deploys)
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    status: "ok",
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

app.get("/", (req, res) => {
  res.json({ success: true, message: "Foodie Atelier API is running" });
});

app.use("/api/auth", authLimiter, authRouter);
app.use("/api/foods", foodRouter);
app.use("/api/cart", cartRouter);
app.use("/api/orders", orderRouter);

app.use(errorHandler);

module.exports = app;
