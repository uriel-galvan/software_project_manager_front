/**
 * Como `useAsync`, pero con la caché de `dataCacheStore`: si la clave ya se leyó, devuelve el dato al
 * instante (sin parpadeo de «cargando») y lo revalida en segundo plano cuando está vencido.
 * `reload()` fuerza una lectura nueva. La clave debe incluir todo lo que cambia el resultado.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError } from '@/api/client';
import { isFresh, useDataCache } from '@/stores/dataCacheStore';
import type { AsyncState } from './useAsync';

export function useCachedAsync<T>(
  key: string,
  loader: (signal: AbortSignal) => Promise<T>,
): AsyncState<T> {
  const entry = useDataCache((state) => state.entries[key]);
  const fetchInto = useDataCache((state) => state.fetchInto);
  const [isLoading, setIsLoading] = useState<boolean>(entry === undefined);
  const [error, setError] = useState<ApiError | null>(null);
  const loaderRef = useRef(loader);
  loaderRef.current = loader;
  const latest = useRef(0);

  const run = useCallback(
    (isForced: boolean): void => {
      const cached = useDataCache.getState().entries[key];
      if (!isForced && isFresh(cached)) {
        setIsLoading(false);
        setError(null);
        return;
      }
      const ticket = ++latest.current;
      // Con dato en caché se revalida sin mostrar «cargando».
      setIsLoading(cached === undefined);
      setError(null);
      fetchInto(key, (signal) => loaderRef.current(signal))
        .then(() => {
          if (ticket === latest.current) setIsLoading(false);
        })
        .catch((cause: unknown) => {
          if (ticket !== latest.current) return;
          setError(cause instanceof ApiError ? cause : new ApiError(String(cause), 0, 'ERRORS.UNKNOWN'));
          setIsLoading(false);
        });
    },
    [key, fetchInto],
  );

  useEffect(() => {
    run(false);
    return () => {
      latest.current += 1;
    };
  }, [run]);

  const reload = useCallback((): void => run(true), [run]);

  return { data: (entry?.data as T | undefined) ?? null, isLoading, error, reload };
}
