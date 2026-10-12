import "dotenv/config";
import { connectDB } from "./config/db.js";
import app from "./app.js";

// Fail fast at startup if critical env vars are missing.
const requiredEnv = ["MONGO_URI", "JWT_SECRET"];
for (const key of requiredEnv) {
  if (!process.env[key]) {
    console.error(`FATAL: Missing required env var ${key}. Exiting.`);
    process.exit(1);
  }
}

const PORT = process.env.PORT || 5000;

await connectDB();

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT} [${process.env.NODE_ENV || "development"}]`);
});