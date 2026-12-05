import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../services/api';

const cache = new Map();

/** Fetch JSON from the API with loading/error state and a small in-memory cache for public GETs. */
export function useFetch(path, { params, enabled = true, cacheKey, keepPrevious = true } = {}) {
  const key = cacheKey ?? (path ? `${path}?${JSON.stringify(params || {})}` : null);
  const [state, setState] = useState(() => ({ data: key && cache.get(key), loading: enabled && !!path && !cache.has(key), error: null }));
  const [nonce, setNonce] = useState(0);
  const paramsRef = useRef(params);
  paramsRef.current = params;

  useEffect(() => {
    if (!enabled || !path) { setState((s) => ({ ...s, loading: false })); return undefined; }
    const ctrl = new AbortController();
    const cached = cache.get(key);
    setState((s) => ({ data: cached ?? (keepPrevious ? s.data : undefined), loading: !cached, error: null }));
    api(path, { params: paramsRef.current, signal: ctrl.signal })
      .then((data) => { if (!path.startsWith('/admin')) cache.set(key, data); setState({ data, loading: false, error: null }); })
      .catch((error) => { if (error.name !== 'AbortError') setState((s) => ({ ...s, loading: false, error })); });
    return () => ctrl.abort();
  }, [key, enabled, path, nonce, keepPrevious]);

  const reload = useCallback(() => { cache.delete(key); setNonce((n) => n + 1); }, [key]);
  return { ...state, reload };
}

export const clearFetchCache = () => cache.clear();
