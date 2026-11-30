/**
 * Una escritura al hub (publicar, descartar, subir una captura…) con su estado.
 * A diferencia de `useAsync`, no corre sola: `run` la dispara y devuelve el
 * resultado, o `null` si falló (el error queda en `error`, con sus `details`).
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError } from '@/api/client';

export interface MutationState<TArgs extends unknown[], TResult> {
  run: (...args: TArgs) => Promise<TResult | null>;
  isRunning: boolean;
  error: ApiError | null;
  reset: () => void;
}

export function toApiError(cause: unknown): ApiError {
  return cause instanceof ApiError ? cause : new ApiError(String(cause), 0, 'ERRORS.UNKNOWN');
}

export function useMutation<TArgs extends unknown[], TResult>(
  action: (...args: TArgs) => Promise<TResult>,
): MutationState<TArgs, TResult> {
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [error, setError] = useState<ApiError | null>(null);
  // Si la pantalla se desmonta a media petición no se toca el estado.
  const alive = useRef<boolean>(true);
  const latest = useRef(action);
  latest.current = action;

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const run = useCallback(async (...args: TArgs): Promise<TResult | null> => {
    setIsRunning(true);
    setError(null);
    try {
      const result = await latest.current(...args);
      if (alive.current) setIsRunning(false);
      return result;
    } catch (cause) {
      if (alive.current) {
        setError(toApiError(cause));
        setIsRunning(false);
      }
      return null;
    }
  }, []);

  const reset = useCallback((): void => setError(null), []);

  return { run, isRunning, error, reset };
}
