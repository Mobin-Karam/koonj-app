import { useCallback, useState } from "react";

export function useAsync<T>() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [value, setValue] = useState<T | null>(null);

  const run = useCallback(async (fn: () => Promise<T>) => {
    setLoading(true);
    setError(null);
    try {
      const v = await fn();
      setValue(v);
      return v;
    } catch (e: any) {
      setError(e?.message ?? "Something went wrong here");
      throw e;
    } finally {
      setLoading(false);
    }
  }, []);

  return { loading, error, value, setValue, run };
}

