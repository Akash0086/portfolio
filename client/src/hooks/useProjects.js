import { useEffect, useState } from "react";
import { fetchProjects } from "../services/api.js";

/**
 * Fetches projects from the backend with explicit loading/error states.
 * Returns { projects, loading, error, refetch }.
 */
export function useProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchProjects();
      setProjects(Array.isArray(data) ? data : []);
    } catch (err) {
      // Prefer the server's message; fall back to a generic note.
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Could not load projects right now.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return { projects, loading, error, refetch: load };
}
