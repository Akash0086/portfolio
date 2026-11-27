import axios from "axios";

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
