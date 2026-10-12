/**
 * Centralized error handler.
 * - Handles Mongoose validation/cast errors and duplicate keys specifically.
 * - For anything else, 4xx errors keep their message (they are intentional),
 *   but 5xx errors return a generic message in production so internal details
 *   (DB errors, file paths, stack hints) never reach the client.
 * - The full error (with stack) is always logged server-side.
 * Must be registered AFTER all routes (it's the final middleware).
 */
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  const isProd = process.env.NODE_ENV === "production";

  // Mongoose validation error (schema rules / required fields).
  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    return res.status(422).json({ message: "Validation failed", errors });
  }

  // Bad ObjectId in URL params (e.g. /api/projects/123).
  if (err.name === "CastError") {
    return res.status(400).json({ message: `Invalid ${err.path}` });
  }

  // Duplicate key (e.g. unique email on admin).
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || "field";
    return res.status(409).json({ message: `Duplicate value for ${field}` });
  }

  const status = err.status || err.statusCode || 500;

  // Log unexpected server errors with the stack; expected 4xx errors briefly.
  if (status >= 500) {
    console.error("Error:", err);
  } else {
    console.warn(`Warn ${status}: ${err.message}`);
  }

  const message =
    status >= 500 && isProd ? "Internal server error" : err.message || "Internal server error";

  return res.status(status).json({ message });
}

/** 404 handler for unmatched routes. */
export function notFound(req, res, next) {
  res.status(404).json({ message: "Route not found" });
}