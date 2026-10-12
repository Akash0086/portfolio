import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";

/**
 * Protect a route: require a valid Bearer JWT.
 * Handles missing header, malformed header, and invalid/expired tokens.
 */
export async function protect(req, res, next) {
  try {
    const authHeader = req.headers.authorization || "";

    // Header must be exactly "Bearer <token>".
    if (!authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Not authorized, no token provided" });
    }

    const token = authHeader.split(" ")[1];
    if (!token) {
      return res.status(401).json({ message: "Not authorized, token missing" });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      // Defensive: server.js also checks this on startup.
      return res.status(500).json({ message: "Server auth misconfiguration" });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, secret);
    } catch (err) {
      // Distinguish expired vs malformed for clearer client feedback.
      if (err.name === "TokenExpiredError") {
        return res.status(401).json({ message: "Session expired, please log in again" });
      }
      return res.status(401).json({ message: "Not authorized, invalid token" });
    }

    // Look up the admin; password field is excluded via schema `select: false`.
    const admin = await Admin.findById(decoded.id);
    if (!admin) {
      return res.status(401).json({ message: "Not authorized, user no longer exists" });
    }

    req.admin = admin;
    next();
  } catch (err) {
    next(err);
  }
}
