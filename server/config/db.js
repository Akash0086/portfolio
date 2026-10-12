import mongoose from "mongoose";

/**
 * Connect to MongoDB using MONGO_URI from env.
 * Connection is reused across hot reloads in dev to avoid connection storms.
 */
export async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    // Fail fast with a clear message rather than a cryptic mongoose error.
    console.error("FATAL: MONGO_URI is not set in environment variables.");
    process.exit(1);
  }

  try {
    // Prevent "Cannot overwrite model once compiled" warnings on hot reload.
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(uri);
      console.log("MongoDB connected");
    }
  } catch (err) {
    console.error("MongoDB connection error:", err.message);
    process.exit(1);
  }
}
