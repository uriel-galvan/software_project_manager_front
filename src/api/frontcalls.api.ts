/** Llamadas del código de los frontends (`apis/graph/front_views.py` del hub). */
import { apiGet } from './client';
import type { FrontCallsDocument, FrontConsumersDocument } from '@/types/frontcalls';

export function fetchFrontCalls(
  slug: string,
  environment: string,
  includeRetired: boolean,
  signal?: AbortSignal,
): Promise<FrontCallsDocument> {
  return apiGet<FrontCallsDocument>(
    `/services/${encodeURIComponent(slug)}/front-calls/`,
    { environment, ...(includeRetired ? { include_retired: '1' } : {}) },
    signal,
  );
}

export function fetchFrontConsumers(
  slug: string,
  environment: string,
  signal?: AbortSignal,
): Promise<FrontConsumersDocument> {
  return apiGet<FrontConsumersDocument>(
    `/services/${encodeURIComponent(slug)}/front-consumers/`,
    { environment },
    signal,
  );
}
