/**
 * Contratos de las notas de la base de conocimiento (flujos, módulos, glosario, endpoints).
 * Espejan `apis/knowledge/services/note_reader.py` del hub.
 */
import type { EndpointContractCheck } from './contract';

export type NoteState = 'current' | 'unverified' | 'orphan' | 'obsolete';

export interface NoteSummary {
  /** Identidad de la nota; lleva el servicio delante (`helpdesk/crear-ticket`). */
  slug: string;
  title: string;
  /** `endpoint`, `modulo`, `flujo`, `glosario`… el hub no lo limita a una lista. */
  type: string;
  /** `null` en una nota cargada a mano sin servicio. */
  service: string | null;
  module: string;
  status: string;
  obsolete: boolean;
  reviewed: boolean;
  updated_at: string;
}

export interface NoteListPayload {
  total: number;
  /** El hub corta la lista; con `true` hay más notas de las mostradas. */
  truncated: boolean;
  /** Conteo por tipo, sobre lo que cumple los filtros del servidor. */
  types: Record<string, number>;
  notes: NoteSummary[];
}

/** Un `[[enlace]]` del cuerpo y la nota a la que apunta (`slug` nulo: no existe o no se ve). */
export interface NoteLink {
  target: string;
  slug: string | null;
  title: string | null;
}

export interface NoteDetail extends NoteSummary {
  /** Solo las notas de endpoint y de módulo se juzgan; el resto no trae estado. */
  note_state?: NoteState;
  /** Sin verificar PORQUE el código o contrato de un endpoint suyo cambió desde que se validó. */
  change_detected?: boolean;
  tags: string[];
  aliases: string[];
  source_files: string[];
  routes: string[];
  methods: string[];
  view_exists_in_ast: boolean | null;
  endpoint_ids: number[];
  links: NoteLink[];
  /** La última comprobación de contrato de cada endpoint de la nota (vacío si no tiene endpoints). */
  contract_checks?: EndpointContractCheck[];
  body: string;
}

export interface NoteFilters {
  service?: string;
  includeObsolete?: boolean;
}
