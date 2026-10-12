import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// In dev, proxy /api to the Express server (port 5000) to avoid CORS friction.
// In production, set VITE_API_URL to the deployed backend base URL.
export default defineConfig({
  plugins: [react()],
  // Plain CSS — no Tailwind. A local (empty) postcss.config.js stops Vite
  // from picking up an unrelated parent project's PostCSS config.
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:5000",
        changeOrigin: true,
      },
    },
  },
});
