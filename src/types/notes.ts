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
  /** Solo con `summary`: otros nombres del término y el primer párrafo del cuerpo. */
  aliases?: string[];
  excerpt?: string;
}

export interface NoteListPayload {
  total: number;
  /** El hub corta la lista; con `true` hay más notas de las mostradas. */
  truncated: boolean;
  /** Conteo por tipo, sobre lo que cumple los filtros del servidor. */
  types: Record<string, number>;
  notes: NoteSummary[];
}

/** Por qué salió un término al buscar: texto exacto, en el título, en un alias, en la definición, o por significado (vectores). */
export type GlossaryMatch = 'exact' | 'title' | 'alias' | 'body' | 'meaning';

export interface GlossaryHit extends NoteSummary {
  match: GlossaryMatch;
}

export interface GlossarySearchPayload {
  query: string;
  total: number;
  /** Cuántos salieron del filtro de texto; el resto (`semantic`) llegó por significado. */
  lexical: number;
  semantic: number;
  notes: GlossaryHit[];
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
  /** Se confirmó sin código y nunca se comparó (I4): sin verificar, pero no es un cambio. */
  never_compared?: boolean;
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
  /** Su estado de vida y la bitácora de cambios (fase F); falta en un hub anterior. */
  lifecycle?: NoteLifecycle;
  /** Confirmaciones e invalidaciones y la línea base de hoy (fase H); falta en un hub anterior. */
  validations?: NoteValidations;
  body: string;
}

/** `apis/knowledge/services/note_status_log.py`: vigente, retirada a mano u obsoleta (su vista salió del código). */
export type NoteLifecycleState = 'vigente' | 'retirada' | 'obsoleta';

/** `NoteAction` del hub: lo que `POST /doc-status/state/` acepta. */
export type NoteAction =
  | 'retirar'
  | 'restaurar'
  | 'confirmar'
  | 'por-confirmar'
  | 'aceptar-propuesta'
  | 'rechazar-propuesta'
  | 'restaurar-version'
  | 'invalidar';

export interface NoteRetirement {
  by: string | null;
  at: string | null;
  reason: string | null;
  /** La nota vigente que la cubre ahora, si quien la retiró lo dijo. */
  replaced_by: string | null;
}

export interface NoteStatusEntry {
  action: NoteAction;
  from: string;
  to: string;
  reason: string;
  by: string;
  at: string;
  replaced_by: string | null;
}

export interface NoteLifecycle {
  state: NoteLifecycleState;
  /** El pipeline dejó una versión nueva sobre una nota revisada, pendiente de aceptar o rechazar. */
  has_proposal: boolean;
  retired?: NoteRetirement;
  /** Del cambio más reciente al más viejo. */
  state_history: NoteStatusEntry[];
}

export interface NoteStatusChangeResult {
  service: string;
  note: string;
  action: NoteAction;
  state: NoteLifecycleState;
  status: string;
  has_proposal: boolean;
}

export interface NoteFilters {
  service?: string;
  includeObsolete?: boolean;
  /** Solo notas de ese tipo (`glosario`…). */
  type?: string;
  /** Texto que se busca en el título, los alias y el cuerpo. */
  query?: string;
  /** Pide `aliases` y `excerpt` en cada fila. */
  withSummary?: boolean;
}

/** `apis/knowledge/models/note_hist.py`: de dónde vino el texto de una versión. */
export type NoteVersionOrigin = 'inicial' | 'entrega' | 'pipeline' | 'propuesta' | 'estado' | 'restauracion';

export interface NoteVersion {
  version: number;
  origin: NoteVersionOrigin;
  by: string;
  at: string;
  /** El commit del código contra el que estaba escrita (vacío si no se supo). */
  commit: string;
  content_hash: string;
  upload: number | null;
  restored_from: number | null;
  title: string;
}

/** `GET /notes/<slug>/versions/`: de la más nueva a la más vieja. */
export interface NoteVersionList {
  current: number | null;
  total: number;
  versions: NoteVersion[];
}

/** `GET /notes/<slug>/versions/?from_version=&to_version=`: diff unificado por líneas. */
export interface NoteVersionDiff {
  from: number;
  to: number;
  added: number;
  removed: number;
  diff: string[];
}

export type ValidationKind = 'confirmacion' | 'invalidacion';

export interface NoteValidationEvent {
  kind: ValidationKind;
  by: string;
  at: string;
  reason: string;
  /** El commit del AST contra el que quedó la nota (vacío si el servicio no publicaba AST). */
  commit: string;
  reviewed_commit: string;
  without_ast: boolean;
}

export interface NoteBasisRow {
  method: string;
  path: string;
  commit: string;
  recorded_at: string;
  code_checked: boolean;
  attested: boolean;
  /** `agent:invalidated`, `version:restored` o vacío. */
  invalidated: string;
}

export interface NoteValidations {
  events: NoteValidationEvent[];
  basis: NoteBasisRow[];
}
