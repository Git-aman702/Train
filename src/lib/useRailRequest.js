"use client";

import { useCallback, useState } from "react";

export default function useRailRequest() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const run = useCallback(async (url) => {
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const response = await fetch(url);
      const body = await response.json();
      if (!response.ok || !body.success) {
        setError(body.error || "Unable to complete that request. Please try again.");
        return null;
      }
      setResult(body);
      return body;
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Network error. Check your connection and try again.");
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { result, loading, error, run };
}
