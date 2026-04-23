import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import pool from "./db.js";
import authRouter from "./routes/Auth.js";
import pinRouter from "./routes/Pins.js";
import userRouter from "./routes/Users.js";

dotenv.config();

const defaultAllowedOrigins = ["http://localhost:5173", "http://127.0.0.1:5173"];
const envAllowedOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const allowedOrigins = [...new Set([...defaultAllowedOrigins, ...envAllowedOrigins])];

const isLocalDevOrigin = (origin) => {
  try {
    const { hostname } = new URL(origin);
    return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1";
  } catch {
    return false;
  }
};

// Initialize express app
const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS configuration
app.use(
  cors({
    credentials: true,
    origin: (origin, callback) => {
      // Allow non-browser clients or same-origin calls with no Origin header.
      if (!origin) return callback(null, true);

      // Always allow explicit allowlist origins.
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      // For local development, allow localhost/loopback regardless of port.
      if (isLocalDevOrigin(origin)) {
        return callback(null, true);
      }

      return callback(new Error(`CORS: Origin ${origin} is not allowed`));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({
    status: "OK",
    message: "TrailSafe API is running",
    timestamp: new Date().toISOString(),
  });
});

// Routes
app.use("/auth", authRouter);
app.use("/pins", pinRouter);
app.use("/users", userRouter);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    status: "FAILED",
    message: "Route not found",
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Server error:", err);

  // Handle JWT errors
  if (err.name === "JsonWebTokenError") {
    return res.status(401).json({
      status: "FAILED",
      message: "Invalid token",
    });
  }

  if (err.name === "TokenExpiredError") {
    return res.status(401).json({
      status: "FAILED",
      message: "Token expired",
    });
  }

  // Handle MySQL errors
  if (err.code === "ER_NO_SUCH_TABLE") {
    return res.status(500).json({
      status: "FAILED",
      message: "Database schema not initialized",
    });
  }

  if (err.code === "ER_DUP_ENTRY") {
    return res.status(409).json({
      status: "FAILED",
      message: "Duplicate entry - record already exists",
    });
  }

  if (err.code === "ER_NO_REFERENCED_ROW") {
    return res.status(400).json({
      status: "FAILED",
      message: "Referenced record not found",
    });
  }

  // Default error response
  res.status(err.status || 500).json({
    status: "FAILED",
    message: err.message || "Internal server error",
  });
});

export default app;
