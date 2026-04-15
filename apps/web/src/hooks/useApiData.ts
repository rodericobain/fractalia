import { useCallback, useEffect, useState } from 'react';
import { apiRequest, HttpMethod } from '../api';

export function useApiData<T>(
  path: string,
  token?: string,
  method: HttpMethod = 'GET',
  body?: unknown,
  immediate = true
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiRequest<T>(path, method, body, token);
      setData(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error inesperado');
    } finally {
      setLoading(false);
    }
  }, [body, method, path, token]);

  useEffect(() => {
    if (immediate) {
      fetchData().catch(() => undefined);
    }
  }, [fetchData, immediate]);

  return { data, loading, error, reload: fetchData, setData };
}
