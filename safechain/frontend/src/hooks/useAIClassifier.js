import { useState, useCallback } from "react";

export function useAIClassifier() {
  const [isClassifying, setIsClassifying] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const classifyReport = useCallback(async (url, contentType) => {
    if (!url || url.length < 5) return null;
    setIsClassifying(true);
    setError(null);
    try {
      const res = await fetch("/api/ai/classify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, contentType }),
      });
      const data = await res.json();
      setResult(data);
      return data;
    } catch (err) {
      const fallback = {
        riskScore: 50, riskLevel: "MEDIUM",
        category: "Unable to classify", confidence: 0.5,
        flags: ["AI_UNAVAILABLE"], fallback: true,
      };
      setResult(fallback);
      return fallback;
    } finally {
      setIsClassifying(false);
    }
  }, []);

  return { classifyReport, isClassifying, result, error };
}
