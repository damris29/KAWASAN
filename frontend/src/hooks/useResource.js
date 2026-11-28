import { useEffect, useState } from "react";
import { getResource } from "../services/api";

export default function useResource(path) {
  const [requestAttempt, setRequestAttempt] = useState(0);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!path) return;

    const controller = new AbortController();
    getResource(path, controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) setResult({ path, requestAttempt, data });
      },
      (error) => {
        if (!controller.signal.aborted) setResult({ path, requestAttempt, error });
      },
    );
    return () => controller.abort();
  }, [path, requestAttempt]);

  const matchesRequest = result?.path === path && result?.requestAttempt === requestAttempt;
  const currentResult = matchesRequest ? result : null;

  return {
    data: currentResult?.data,
    error: currentResult?.error,
    loading: Boolean(path && !currentResult),
    retry: () => setRequestAttempt((attempt) => attempt + 1),
  };
}
