import { defineConfig } from "vitest/config";

// Test settings. These env values are used ONLY while running tests, so your
// real .env (and your real database) is never touched.
export default defineConfig({
  test: {
    environment: "node",
    env: {
      NODE_ENV: "test",
      JWT_SECRET: "test-secret",
      JWT_EXPIRES_IN: "1h",
      CLIENT_URL: "http://localhost:5173",
      MONGO_URI: "mongodb://127.0.0.1:1/never-used-in-tests",
    },
  },
});