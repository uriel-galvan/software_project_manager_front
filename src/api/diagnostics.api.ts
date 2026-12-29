/** Errores, continuidad y trazas de un servicio (`apis/graph/diagnostico_views.py` del hub). */
import { apiGet } from './client';
import type {
  ContinuityReport,
  ErrorDirection,
  ErrorsReport,
  TraceTree,
  TracesReport,
} from '@/types/diagnostics';

export interface DiagnosticsQuery {
  days: number;
  /** Sin entorno, todos. */
  environment?: string;
  /** Solo este endpoint del servicio (id del catálogo). */
  endpoint?: number;
}

function params(query: DiagnosticsQuery): Record<string, string> {
  return {
    days: String(query.days),
    ...(query.environment ? { environment: query.environment } : {}),
    ...(query.endpoint !== undefined ? { endpoint: String(query.endpoint) } : {}),
  };
}

function base(slug: string): string {
  return `/services/${encodeURIComponent(slug)}`;
}

export function fetchErrors(
  slug: string,
  query: DiagnosticsQuery & { direction?: ErrorDirection },
  signal?: AbortSignal,
): Promise<ErrorsReport> {
  return apiGet<ErrorsReport>(
    `${base(slug)}/errors/`,
    { ...params(query), ...(query.direction ? { direction: query.direction } : {}) },
    signal,
  );
}

export function fetchContinuity(
  slug: string,
  query: DiagnosticsQuery,
  signal?: AbortSignal,
): Promise<ContinuityReport> {
  return apiGet<ContinuityReport>(`${base(slug)}/continuity/`, params(query), signal);
}

export function fetchTraceBreaks(
  slug: string,
  query: DiagnosticsQuery,
  signal?: AbortSignal,
): Promise<TracesReport> {
  // Las trazas viven pocos días en el hub (7).
  return apiGet<TracesReport>(
    `${base(slug)}/traces/`,
    params({ ...query, days: Math.min(query.days, 7) }),
    signal,
  );
}

export function fetchTrace(traceId: string, signal?: AbortSignal): Promise<TraceTree> {
  return apiGet<TraceTree>(`/traces/${encodeURIComponent(traceId)}/`, undefined, signal);
}
