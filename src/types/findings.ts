/** Hallazgos de documentación (`/services/apis/findings/`): lo que el pipeline y los agentes no pudieron arreglar. */

export type FindingStatus = 'open' | 'addressed' | 'dismissed';
export type FindingOrigin = 'mcp' | 'pipeline';

export interface Finding {
  id: number;
  /** Slug del servicio; `null` en los del pipeline que no cuelgan de ninguno. */
  service: string | null;
  service_name: string | null;
  text: string;
  location: string;
  status: FindingStatus;
  origin: FindingOrigin;
  reporter: string;
  kind: string;
  /** Recurso al que apunta: `nota:…`, `endpoint:…`, o vacío. */
  ref: string;
  run_id: string | null;
  created_at: string;
  updated_at: string;
}

export type FindingCounts = Record<FindingStatus, number>;

/** `GET /findings/`: cuenta por estado sobre el mismo conjunto, sin el filtro de estado. */
export interface FindingsPage {
  findings: Finding[];
  counts: FindingCounts;
  next_offset: number | null;
  kinds: string[];
}

export interface FindingsQuery {
  service?: string;
  status?: FindingStatus;
  origin?: FindingOrigin;
  kind?: string;
  q?: string;
  limit?: number;
  offset?: number;
}

/** Lo que el panel pinta: las páginas ya acumuladas. */
export interface FindingsView {
  findings: Finding[];
  counts: FindingCounts;
  nextOffset: number | null;
  kinds: string[];
}

/** Filtros de la pantalla; la cadena vacía es «sin filtro». El estado siempre va (son las pestañas). */
export interface FindingsFilters {
  service: string;
  origin: FindingOrigin | '';
  kind: string;
  q: string;
  status: FindingStatus;
}
