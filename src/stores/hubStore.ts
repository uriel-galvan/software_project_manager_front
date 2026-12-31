/**
 * Store del hub: catálogo, grafo, salud y sesión por entorno.
 *
 * Una sola lectura por entorno que reusan todas las pantallas. Cada carga
 * aborta la anterior, así un cambio de entorno no pisa datos con respuestas
 * viejas. Las pantallas lo leen con selectores (`useHubStore(s => s.bundle)`)
 * o con los hooks de `hubSelectors.ts`.
 */
import { create } from 'zustand';
import { ApiError } from '@/api/client';
import { fetchMe } from '@/api/docs.api';
import { fetchGraph, fetchHealth, fetchServices, fetchUnresolved } from '@/api/registry.api';
import type {
  Environment,
  GraphPayload,
  HealthPayload,
  Me,
  ServiceSummary,
  UnresolvedPayload,
} from '@/types/api';

export const DEFAULT_WINDOW_DAYS = 7;

export interface HubBundle {
  services: ServiceSummary[];
  graph: GraphPayload;
  health: HealthPayload;
  unresolved: UnresolvedPayload;
}

interface HubState {
  environment: Environment;
  windowDays: number;
  me: Me | null;
  bundle: HubBundle | null;
  isLoading: boolean;
  error: ApiError | null;
  load: (environment: Environment, windowDays?: number) => Promise<void>;
  loadMe: () => Promise<void>;
  reload: () => void;
  setWindowDays: (days: number) => void;
}

let bundleRequest: AbortController | null = null;
let meRequest: AbortController | null = null;

function isAbort(cause: unknown): boolean {
  return cause instanceof DOMException && cause.name === 'AbortError';
}

function toApiError(cause: unknown): ApiError {
  return cause instanceof ApiError ? cause : new ApiError(String(cause), 0, 'ERRORS.UNKNOWN');
}

export const useHubStore = create<HubState>()((set, get) => ({
  environment: 'dev',
  windowDays: DEFAULT_WINDOW_DAYS,
  me: null,
  bundle: null,
  isLoading: true,
  error: null,

  load: async (environment, windowDays = get().windowDays) => {
    bundleRequest?.abort();
    const request = new AbortController();
    bundleRequest = request;
    set({ environment, windowDays, isLoading: true, error: null });
    try {
      const [services, graph, health, unresolved] = await Promise.all([
        fetchServices(request.signal),
        fetchGraph(environment, windowDays, 0, request.signal),
        fetchHealth(environment, request.signal),
        fetchUnresolved(environment, request.signal),
      ]);
      if (request.signal.aborted) return;
      set({ bundle: { services, graph, health, unresolved }, isLoading: false });
    } catch (cause: unknown) {
      if (request.signal.aborted || isAbort(cause)) return;
      set({ bundle: null, error: toApiError(cause), isLoading: false });
    }
  },

  loadMe: async () => {
    meRequest?.abort();
    const request = new AbortController();
    meRequest = request;
    try {
      const me = await fetchMe(request.signal);
      if (!request.signal.aborted) set({ me });
    } catch (cause: unknown) {
      if (request.signal.aborted || isAbort(cause)) return;
      set({ me: null });
    }
  },

  reload: () => {
    void get().load(get().environment);
    void get().loadMe();
  },

  setWindowDays: (days) => {
    void get().load(get().environment, days);
  },

}));
