/** Errores, continuidad y trazas (`apis/graph/diagnostico_views.py` del hub). Solo contadores y tipos: nunca mensajes. */

export type ErrorDirection = 'saliente' | 'entrante' | 'ambas';

/** Lo que el cliente instalado en quien llama reporta de su salud; `null` si el servicio aún no lo tiene. */
export interface ClientReporting {
  batches_24h: number;
  reliable: boolean;
  last_batch_at?: string | null;
  instances_24h?: number;
  dropped_24h?: number;
  calls_24h?: number;
  sample_rate?: number;
}

/** Telemetría de la llamada; vacío cuando no hay cliente que la mida. */
export interface ErrorTelemetry {
  avg_ms?: number | null;
  max_ms?: number | null;
  first_seen?: string | null;
  last_seen?: string | null;
  sample_rate?: number | null;
  match_mode?: string | null;
  reporting?: ClientReporting | null;
}

export interface ErrorItem {
  direction: Exclude<ErrorDirection, 'ambas'>;
  environment: string;
  source: { service: string | null; operation: string; call_site: string | null };
  target: {
    service: string | null;
    host: string;
    method: string;
    path: string;
    endpoint: string | null;
    resolution: string | null;
  };
  calls: number;
  errors: number;
  error_rate: number | null;
  /** `{"503": 2}`: respuestas por código HTTP (>= 400). */
  error_codes: Record<string, number>;
  /** Fallas sin respuesta por tipo de excepción. */
  error_types: Record<string, number>;
  last_error_at: string | null;
  last_error_day: string | null;
  telemetry?: ErrorTelemetry;
}

export interface ErrorsReport {
  service: string;
  endpoint: string | null;
  window_days: number;
  direction: ErrorDirection;
  environment: string | null;
  summary: {
    calls_with_errors: number;
    calls: number;
    errors: number;
    by_code: Record<string, number>;
    by_type: Record<string, number>;
    by_counterpart: Record<string, number>;
    /** Errores de un cliente anterior a 0.1.2, que no los desglosaba. */
    errors_without_breakdown: number;
  };
  items: ErrorItem[];
  total_items: number;
  truncated: boolean;
  hidden: number;
}

export type Verdict = 'ruptura' | 'no_concluyente';

export interface ContinuityItem {
  verdict: Verdict;
  at: { service: string; endpoint: string; environment: string };
  expected_next: { service: string | null; host: string; method: string; path: string };
  baseline: { inbound: number; outbound: number; ratio: number };
  recent: { inbound: number; outbound: number; ratio: number };
  /** 1 = dejó de llamar del todo. */
  drop: number;
  last_outbound_day: string | null;
  callers: Array<{ service: string | null; calls_recent: number; errors: number; error_codes: Record<string, number> }>;
  reporting: ClientReporting | null;
}

export interface ContinuityReport {
  service: string;
  endpoint: string | null;
  recent_days: number;
  baseline_days: number;
  min_calls: number;
  watched_continuations: number;
  summary: { broken: number; inconclusive: number };
  items: ContinuityItem[];
  total_items: number;
  truncated: boolean;
  hidden: number;
}

export type TraceBreakKind = 'sin_registro_en_destino' | 'sin_continuacion';
export type TraceVerdict = 'corte' | 'no_concluyente';

export interface TraceBreak {
  kind: TraceBreakKind;
  verdict: TraceVerdict;
  traces: number;
  sample_traces: string[];
  last_at: string | null;
  /** Cómo terminó la llamada: código HTTP o tipo de excepción, con cuántas trazas. */
  outcomes: Record<string, number>;
  why: string;
  /** Solo `sin_registro_en_destino`. */
  from?: { service: string | null; operation: string };
  to?: { service: string | null; host: string; method: string; path: string };
  /** Solo `sin_continuacion`. */
  at?: { service: string | null; operation: string };
  expected_next?: string;
}

export interface TracesReport {
  service: string;
  endpoint: string | null;
  window_hours: number;
  grace_minutes: number;
  summary: { broken_traces: number; inconclusive_traces: number; by_kind: Record<string, number> };
  items: TraceBreak[];
  total_items: number;
  truncated: boolean;
  hidden: number;
}

export interface TraceSpanNode {
  span: string;
  parent: string | null;
  kind: 'client' | 'server';
  service: string;
  operation: string;
  started_at: string;
  duration_ms: number;
  status: number | null;
  error_type: string | null;
  target?: { service: string | null; host: string; method: string; path: string };
  /** Solo en un `client`: el destino no reportó haberlo atendido. */
  missing_child?: string;
}

export interface TraceTree {
  trace_id: string;
  spans: TraceSpanNode[];
  hidden: number;
  truncated: boolean;
}
