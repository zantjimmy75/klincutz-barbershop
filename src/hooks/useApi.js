import { useCallback, useState } from "react";
import { getErrorMessage } from "../services/format";

/**
 * useApi - a small hook that wraps API calls with loading + error state
 * so components don't each have to manage this boilerplate.
 */
export function useApi() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const run = useCallback(async (fn, options = {}) => {
    setLoading(true);
    setError(null);
    try {
      const result = await fn();
      setLoading(false);
      return { success: true, data: result?.data, response: result };
    } catch (err) {
      setLoading(false);
      const message = getErrorMessage(err);
      setError(message);
      if (options.onError) options.onError(message);
      return { success: false, error: message, response: err };
    }
  }, []);

  const reset = useCallback(() => setError(null), []);

  return { loading, error, setError, reset, run };
}
