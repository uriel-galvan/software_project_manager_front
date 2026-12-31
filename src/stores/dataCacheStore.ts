/**
 * Caché de lecturas del servidor (modelo de datos, ERD, markdown, detalle de modelo).
 *
 * Al volver a una pantalla se muestra lo último que se leyó al instante y, si ya pasó el TTL o se
 * invalidó, se revalida en segundo plano. Dos pantallas que piden lo mismo a la vez comparten una sola
 * petición. Los errores no se guardan. Las claves empiezan por `servicio/` para poder invalidar
 * todo lo de un servicio tras una escritura.
 */
import { create } from 'zustand';

export const CACHE_TTL_MS = 60_000;

interface CacheEntry {
  data: unknown;
  at: number;
}

interface DataCacheState {
  entries: Record<string, CacheEntry>;
  /** Lee `key` con `loader`; si ya hay una lectura en curso para esa clave, la comparte. */
  fetchInto: <T>(key: string, loader: (signal: AbortSignal) => Promise<T>) => Promise<T>;
  /** Marca como vencido todo lo que empieza por `prefix` (se conserva el dato para mostrarlo mientras se revalida). */
  invalidate: (prefix: string) => void;
  clear: () => void;
}

const inFlight = new Map<string, Promise<unknown>>();

export const useDataCache = create<DataCacheState>()((set) => ({
  entries: {},

  fetchInto: <T,>(key: string, loader: (signal: AbortSignal) => Promise<T>): Promise<T> => {
    const running = inFlight.get(key);
    if (running) return running as Promise<T>;
    // La petición se comparte entre pantallas, así que no se aborta al desmontar una de ellas.
    const request = loader(new AbortController().signal)
      .then((data) => {
        set((state) => ({ entries: { ...state.entries, [key]: { data, at: Date.now() } } }));
        return data;
      })
      .finally(() => inFlight.delete(key));
    inFlight.set(key, request);
    return request;
  },

  invalidate: (prefix) =>
    set((state) => {
      const entries: Record<string, CacheEntry> = {};
      for (const [key, entry] of Object.entries(state.entries)) {
        entries[key] = key.startsWith(prefix) ? { ...entry, at: 0 } : entry;
      }
      return { entries };
    }),

  clear: () => {
    inFlight.clear();
    set({ entries: {} });
  },
}));

export function isFresh(entry: { at: number } | undefined, now: number = Date.now()): boolean {
  return entry !== undefined && now - entry.at < CACHE_TTL_MS;
}
