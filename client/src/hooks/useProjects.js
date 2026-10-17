import { useCallback, useEffect, useRef, useState } from "react";
import { fetchProjects } from "../services/api.js";

export function useProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [slow, setSlow] = useState(false);
  const [error, setError] = useState(null);
  const requestId = useRef(0);

  const load = useCallback(async () => {
    const id = ++requestId.current; // only the latest request may update state
    setLoading(true);
    setSlow(false);
    setError(null);

    // after 3s still waiting -> flag "slow" so UI can show the waking-up note
    const slowTimer = setTimeout(() => {
      if (id === requestId.current) setSlow(true);
    }, 3000);

    try {
      const data = await fetchProjects();
      if (id !== requestId.current) return;
      setProjects(Array.isArray(data) ? data : []);
    } catch (err) {
      if (id !== requestId.current) return;
      const isTimeout = err?.code === "ECONNABORTED";
      setError(
        isTimeout
          ? "The server is taking too long to respond. Please try again."
          : err?.response?.data?.message || "Could not load projects right now."
      );
    } finally {
      clearTimeout(slowTimer);
      if (id === requestId.current) {
        setLoading(false);
        setSlow(false);
      }
    }
  }, []);

  useEffect(() => {
    load();
    return () => {
      requestId.current++; // invalidate in-flight request on unmount
    };
  }, [load]);

  return { projects, loading, slow, error, refetch: load };
}