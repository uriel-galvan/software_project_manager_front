import { useCallback, useEffect, useState } from 'react';

function readQuery(): URLSearchParams {
  return new URLSearchParams(window.location.hash.split('?').slice(1).join('?'));
}

/** Reemplaza sólo filtros: Atrás regresa a la tarea, no a cada tecla escrita. */
export function useRouteQuery(): [URLSearchParams, (values: Record<string, string | undefined>) => void] {
  const [query, setQuery] = useState(readQuery);
  useEffect(() => {
    const update = (): void => setQuery(readQuery());
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);
  const patch = useCallback((values: Record<string, string | undefined>): void => {
    const params = readQuery();
    for (const [key, value] of Object.entries(values)) {
      if (value) params.set(key, value); else params.delete(key);
    }
    const path = window.location.hash.split('?')[0];
    window.history.replaceState(null, '', `${path}${params.size ? `?${params}` : ''}`);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  }, []);
  return [query, patch];
}
