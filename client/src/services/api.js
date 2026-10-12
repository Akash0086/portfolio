import axios from "axios";

/**
 * Centralized API service.
 * - In dev, Vite proxies "/api" -> http://localhost:5000 (see vite.config.js).
 * - In production, set VITE_API_URL to the deployed backend, e.g.
 *   https://portfolio-api.onrender.com  (no trailing slash).
 *
 * All functions return the parsed data and throw on error, so callers can
 * use try/catch or .catch() for error states.
 */

const baseURL = import.meta.env.VITE_API_URL || "";

const api = axios.create({
  baseURL,
  timeout: 10000,
  headers: { "Content-Type": "application/json" },
});

// ---- Projects (public) ----
export async function fetchProjects() {
  const { data } = await api.get("/api/projects");
  return data;
}

// ---- Contact (public) ----
export async function sendContactMessage({ name, email, message }) {
  const { data } = await api.post("/api/contact", { name, email, message });
  return data;
}

export default api;
