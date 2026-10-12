import "dotenv/config";
import express from "express";
import helmet from "helmet";
import cors from "cors";
import mongoSanitize from "express-mongo-sanitize";

import { notFound, errorHandler } from "./middleware/errorHandler.js";
import projectRoutes from "./routes/projectRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";
import authRoutes from "./routes/authRoutes.js";

// This file only BUILDS the app. server.js connects to the database and starts
// listening. Keeping them apart lets tests import the app without a database.
const app = express();

// Trust first proxy so req.ip and rate-limit keys work correctly behind
// Render's load balancer (and any other reverse proxy).
app.set("trust proxy", 1);

// Security headers.
app.use(helmet());

// CORS — allow only the configured client origins.
const allowedOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

if (process.env.NODE_ENV === "production" && allowedOrigins.length === 0) {
  console.warn(
    "WARNING: CLIENT_URL is empty in production. All cross-origin browser requests will be blocked."
  );
}

app.use(
  cors({
    origin(origin, cb) {
      // Allow same-origin / server-to-server (no Origin header) and whitelisted origins.
      if (!origin || allowedOrigins.includes(origin)) return cb(null, true);

      // Reject with 403 and a message that does not echo the origin back.
      const err = new Error("Origin not allowed by CORS");
      err.status = 403;
      return cb(err);
    },
    credentials: true,
  })
);

// Body parsing.
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: true }));

// Strip $ and . from user-supplied data to prevent NoSQL operator injection.
app.use(mongoSanitize());

// Health check (useful for Render / uptime monitors).
app.get("/api/health", (_req, res) => res.json({ status: "ok", uptime: process.uptime() }));

// Routes.
app.use("/api/projects", projectRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/auth", authRoutes);

// 404 + centralized error handler (must be last).
app.use(notFound);
app.use(errorHandler);

export default app;