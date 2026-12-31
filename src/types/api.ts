import type { ServiceSystemRef } from './systems';
/**
 * Contratos de lectura del Registry Hub (`software_manager`).
 * Cada interfaz espeja un serializer o el payload literal de una vista DRF.
 */

/** Envoltura ASCEND: `software_manager/renderers.py`. */
export interface AscendSuccess<T> {
  status: 'success';
  data: T;
}

export interface AscendError {
  status: 'error';
  /** El hub manda el texto en `error` (`custom_exception_handler`). */
  error?: string;
  message?: string;
  detail?: string;
  code?: string;
  /** Motivos con estructura (guías y plantillas): textos o `{ruta, mensaje}`. */
  errors?: unknown[];
}

export type AscendEnvelope<T> = AscendSuccess<T> | AscendError;

/**
 * Los `list` de ViewSet vienen paginados (`PAGE_SIZE = 50` en settings). Los
 * `@action` que construyen su `Response` a mano, no: `/services/{slug}/endpoints/`
 * y `/endpoints/{id}/consumers/` devuelven el payload plano.
 */
export interface Paginated<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export type Environment = 'dev' | 'staging' | 'prod';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'OPTIONS';

/* ── catálogo ─────────────────────────────────────────────── */

/** `Regd1HostSerializer` */
export interface HostAlias {
  regd1_index: number;
  regd1_environment: string;
  regd1_host: string;
  regd1_host_key: string;
  regd1_isexternal: boolean;
}

/** `RegMstrSerializer` — `/services/apis/services/` */
export interface ServiceSummary {
  reg_index: number;
  reg_slug: string;
  reg_name: string;
  reg_description: string;
  reg_owner_team: string;
  reg_repo_url: string;
  /** Campos de la ficha editados a mano: el manifest ya no los pisa. */
  reg_locked_fields: ServiceCardField[];
  endpoint_count: number;
  reg_created_at: string;
  reg_updated_at: string;
}

/** `RegMstrDetailSerializer` — `/services/apis/services/{slug}/` */
export interface ServiceDetail extends ServiceSummary {
  hosts: HostAlias[];
  /** El sistema al que pertenece (backend + frontend juntos), o `null` si va suelto. */
  system: ServiceSystemRef | null;
  /** Registrado como frontend: sin endpoints propios; su código dice qué llama (pestaña «Llamadas»). */
  is_frontend: boolean;
}

/* ── administración ───────────────────────────────────────── */

/** Campos de la ficha que también escribe el manifest (`CARD_FIELDS`). */
export type ServiceCardField =
  | 'reg_name'
  | 'reg_description'
  | 'reg_owner_team'
  | 'reg_repo_url';

export type ServiceCardInput = Partial<Record<ServiceCardField, string>>;

/** `RegMstrWriteSerializer` en alta: el slug solo se fija aquí. */
export interface ServiceCreateInput extends ServiceCardInput {
  reg_slug: string;
}

/** `HostWriteSerializer` */
export interface HostInput {
  service?: string;
  regd1_environment?: string;
  regd1_host?: string;
  regd1_isexternal?: boolean;
}

/** `Regd4TokenSerializer` — nunca trae el secreto. */
export interface ServiceToken {
  regd4_index: number;
  service: string;
  regd4_environment: string;
  regd4_label: string;
  regd4_created_at: string;
  regd4_last_used_at: string | null;
  regd4_revoked_at: string | null;
  /** Último envío que el hub rechazó (entorno o servicio equivocado); se limpia al aceptar uno. */
  regd4_last_rejected_at: string | null;
  regd4_last_rejection: string;
  is_active: boolean;
  /** `false` en tokens emitidos antes de guardar el secreto cifrado. */
  is_recoverable: boolean;
}

/** `Regd4TokenSecretSerializer` — lo devuelven emitir, rotar y revelar. */
export interface ServiceTokenSecret extends ServiceToken {
  token: string;
}

export interface TokenUpdateInput {
  environment?: string;
  label?: string;
}

/** `Regd3EndpointSerializer` */
export interface EndpointSummary {
  regd3_index: number;
  service: string;
  regd3_environment: string;
  regd3_method: HttpMethod;
  regd3_path_template: string;
  regd3_summary: string;
  regd3_owner_team: string;
  regd3_tags: string[];
  regd3_isdeprecated: boolean;
  regd3_retired_at: string | null;
  /** Módulo curado de la nota que documenta el endpoint; `null` si ninguna nota asignada lo cubre. */
  module: EndpointModule | null;
}

export interface EndpointModule {
  key: string;
  name: string;
}

/** Bloques de `regd3_schema` — `catalog/services/openapi.py:extract_schema`. */
export interface OpenApiSchemaNode {
  type?: string;
  format?: string;
  enum?: unknown[];
  items?: OpenApiSchemaNode;
  properties?: Record<string, OpenApiSchemaNode>;
  required?: string[];
  description?: string;
  $ref?: string;
}

export interface OpenApiParameter {
  name: string;
  in: 'path' | 'query' | 'header' | 'cookie';
  required?: boolean;
  description?: string;
  schema?: OpenApiSchemaNode;
}

export interface OpenApiMediaType {
  schema?: OpenApiSchemaNode;
}

export interface OpenApiRequestBody {
  required?: boolean;
  description?: string;
  content?: Record<string, OpenApiMediaType>;
}

export interface OpenApiResponse {
  description?: string;
  content?: Record<string, OpenApiMediaType>;
}

export interface EndpointSchema {
  parameters?: OpenApiParameter[];
  requestBody?: OpenApiRequestBody;
  responses?: Record<string, OpenApiResponse>;
}

/** Una entrada de `regd3_declared_deps` (bloque `x-registry` del manifest). */
export interface DeclaredDependency {
  servicio?: string;
  llamada?: string;
  origen?: string;
}

/** `Regd3EndpointDetailSerializer` — `/services/apis/endpoints/{pk}/` */
export interface EndpointDetail extends EndpointSummary {
  regd3_description: string;
  regd3_use_case: string;
  regd3_requires: Record<string, unknown>;
  regd3_declared_deps: DeclaredDependency[];
  regd3_operation_id: string;
  regd3_schema: EndpointSchema;
  regd3_shape: string;
  regd3_inbound_label: string;
  regd3_first_seen: string;
  regd3_last_seen: string;
}

/* ── grafo ────────────────────────────────────────────────── */

/** `GraphView` — `/services/apis/graph/` */
export interface GraphNode {
  service: string;
  reliable: boolean;
}

export interface GraphEdge {
  source: string;
  target: string;
  calls: number;
  errors: number;
  operations: number;
  stale: boolean;
}

export interface GraphPayload {
  environment: string;
  since_days: number;
  nodes: GraphNode[];
  edges: GraphEdge[];
  warnings: string[];
}

/** Un enlace endpoint a endpoint (`/graph/links/`). `source_endpoint` es `null` para tareas o llamadas sin endpoint propio. */
export interface GraphLinkEndpoint {
  id: number;
  method: string;
  path: string;
}

export interface GraphLink {
  source_service: string;
  source_operation: string;
  source_endpoint: GraphLinkEndpoint | null;
  target_service: string;
  target_method: string;
  target_path: string;
  target_endpoint: GraphLinkEndpoint | null;
  calls: number;
  errors: number;
  stale: boolean;
}

export interface GraphLinks {
  environment: string;
  source: string;
  target: string;
  since_days: number;
  /** Cuántos enlaces hay en total; `links` trae como mucho 200. */
  total: number;
  links: GraphLink[];
}

/** `UnresolvedView` — `/services/apis/unresolved/` */
export interface UnresolvedHost {
  host: string;
  calls: number;
}

export interface UnresolvedPayload {
  environment: string;
  hosts: UnresolvedHost[];
}

/** `HealthReportView` — `/services/apis/health/` */
export interface HealthSignals {
  reporting_incomplete: boolean;
  deploys_without_reporting: boolean;
  partial_sampling: boolean;
}

export interface ServiceHealth {
  service: string;
  last_batch_at: string | null;
  last_manifest_at: string | null;
  batches_24h: number;
  instances_24h: number;
  calls_24h: number;
  dropped_24h: number;
  sample_rate: number;
  signals: HealthSignals;
  reliable: boolean;
}

export interface HealthPayload {
  environment: string;
  services: ServiceHealth[];
}

/* ── impacto ──────────────────────────────────────────────── */

/** `graph/services/impact.py:consumidores` — salud embebida por consumidor. */
export interface ConsumerHealth {
  reporting: boolean;
  dropped_24h: number;
  reliable: boolean;
}

export interface ObservedConsumer {
  service: string;
  operation: string;
  /** Endpoint del catálogo que emite la llamada; null si es tarea o sin atribuir. */
  source_endpoint: number | null;
  call_site: string;
  /** La clave real es `calls_{dias}d`; el cliente la normaliza a `calls_window`. */
  calls_window: number;
  calls_total: number;
  estimated_calls: number;
  errors: number;
  /** Errores por código HTTP (>= 400): `{"503": 2}`. Vacío en clientes anteriores a 0.1.2. */
  error_codes: Record<string, number>;
  /** Fallas sin respuesta por tipo de excepción (timeout, conexión). Nunca el mensaje. */
  error_types: Record<string, number>;
  last_error_at: string | null;
  last_seen: string;
  health: ConsumerHealth;
}

export interface DeclaredOnlyConsumer {
  service: string;
  declared_call: string;
  declared_in: string;
}

export interface ConsumersPayload {
  endpoint: string;
  service: string;
  retired_at: string | null;
  consumers: ObservedConsumer[];
  declared_only: DeclaredOnlyConsumer[];
  /** Destinos distintos a los que llama este endpoint (dirección saliente). */
  outgoing: number;
}

/** Una llamada que el endpoint hace a otro servicio o a un host sin dueño. */
export interface OutgoingCall {
  target_service: string | null;
  target_endpoint: number | null;
  target_host: string;
  method: HttpMethod;
  /** Plantilla del catálogo si se resolvió; si no, la ruta observada. */
  path: string;
  resolution: string;
  call_site: string;
  /** La clave real es `calls_{dias}d`; el cliente la normaliza a `calls_window`. */
  calls_window: number;
  calls_total: number;
  errors: number;
  error_codes: Record<string, number>;
  error_types: Record<string, number>;
  last_error_at: string | null;
  last_seen: string;
}

export interface OutgoingPayload {
  endpoint: string;
  service: string;
  calls: OutgoingCall[];
  hidden_targets: number;
}

/* ── búsqueda ─────────────────────────────────────────────── */

export interface SearchPayload {
  query: string;
  results: EndpointSummary[];
}

/* ── salud del proceso ────────────────────────────────────── */

export interface HealthzPayload {
  db: boolean;
  redis: boolean;
}

/* ── sesión y documentación (docs/10-carga-documentacion.md) ──────────── */

/** `GET /auth/me/` — quién soy y qué puedo. */
export interface Me {
  authenticated: boolean;
  login?: string;
  name?: string;
  email?: string;
  /** `pending` espera a que un administrador la apruebe; `revoked`, le quitaron el acceso. */
  status?: 'pending' | 'approved' | 'revoked';
  has_token?: boolean;
  /** Clientes MCP (OAuth) con tokens vigentes de esta persona. */
  mcp_clients?: number;
  /** Códigos globales: `HUB.ADMIN`. */
  permissions?: string[];
  /** Slug → códigos (`SERVICE.READ`, `SERVICE.MANAGE`) de los servicios que ve. */
  services?: Record<string, string[]>;
}

/** `WriterSerializer` — `/services/apis/mcp-writers/` (nunca lleva el token). */
export interface McpWriter {
  regd16_index: number;
  regd16_name: string;
  regd16_github_login: string;
  /** Donde lee y escribe. */
  services: string[];
  /** Donde solo lee. */
  read_services: string[];
  regd16_created_by: string;
  regd16_created_at: string;
  regd16_last_used_at: string | null;
  regd16_revoked_at: string | null;
  is_active: boolean;
}

/** Alta y rotación: el token viaja una sola vez, aquí. */
export interface McpWriterSecret extends McpWriter {
  token: string;
}

export interface McpWriterInput {
  name: string;
  github_login: string;
  /** Lectura y escritura. */
  services: string[];
  /** Solo lectura. */
  read_services: string[];
}

export type UploadMode = 'merge' | 'replace';
export type UploadStatus = 'pending' | 'processing' | 'done' | 'error';

/** El reporte de `import_raw_notes`, tal como lo guarda la carga. */
export interface UploadNotesReport {
  created: number;
  updated: number;
  unchanged: number;
  proposed: number;
  skipped: string[];
  linked: number;
  unlinked: number;
  not_in_ast: string[];
  undocumented_ast: number;
}

export interface UploadReport {
  manifest?: {
    result: 'created' | 'unchanged';
    endpoints?: { created: number; updated: number; retired: number };
  } | null;
  mode?: UploadMode;
  environment?: string;
  notes?: UploadNotesReport;
  /** Solo en `replace`. */
  retired?: number;
  revived?: number;
  /** Archivos del zip que no son documentación (HALLAZGOS.md, REPORTE.md…). */
  ignored?: string[];
}

/** `UploadSerializer` — `/services/apis/doc-uploads/`. */
export interface DocUpload {
  regd17_index: number;
  service: string;
  regd17_environment: string;
  regd17_mode: UploadMode;
  regd17_source: 'http' | 'mcp';
  regd17_by: string;
  regd17_filename: string;
  regd17_size: number;
  regd17_status: UploadStatus;
  regd17_report: UploadReport;
  regd17_error: string;
  regd17_created_at: string;
  regd17_finished_at: string | null;
}

/**
 * Veredicto de un endpoint (`documentacion_pendiente` / `/doc-status/`): sin nota, validado por agente
 * (`current`) o sin verificar (`unverified`; con `change_detected` si es porque cambió).
 */
export type DocStatusKind = 'missing' | 'current' | 'unverified';
/** Por qué una nota quedó sin verificar por un cambio: cambió el contrato y/o el código. */
/** `agent:invalidated` (fase H) y `version:restored` (fase G): alguien la dejó sin verificar a propósito. */
export type StaleReason = 'contract' | 'code' | 'agent:invalidated' | 'version:restored';

/** Por qué el contador de cambios sin atribuir no trae un número (nunca es un cero inventado). */
export type UnattributedReason = 'no_head' | 'no_diff' | 'no_reach' | 'outdated';

/** Archivos `.py` cambiados desde lo documentado que ningún endpoint alcanza. */
export type Unattributed =
  | {
      status: 'known';
      count: number;
      /** Una muestra (los primeros 50); `count` es el total. */
      files: string[];
      truncated: boolean;
      documented_commit: string;
      head_commit: string;
    }
  | { status: 'unknown'; reason: UnattributedReason; message: string };

export interface DocServiceStatus {
  service: string;
  /** Endpoints vigentes del servicio. */
  total: number;
  /** Con nota, esté validada o no. */
  documented: number;
  /** Sin nota (sin documentar). */
  pending: number;
  /** Con nota que no se puede dar por validada (incluye los que cambiaron: `pending_analysis`). */
  unverified: number;
  /** Con nota validada por agente cuyo código no ha cambiado. */
  current: number;
  orphan_notes: number;
  /** De los sin verificar, los que lo están porque su contrato o código cambió desde la validación. */
  pending_analysis: number;
  /** De los validados, los que tienen aviso `code:deep` (fase E); un hub anterior no lo manda. */
  deep_changes?: number;
  documented_pct: number;
  current_pct: number;
  unattributed: Unattributed;
}

/** Estado de una nota de endpoint vigente. */
export type NoteState = 'current' | 'unverified' | 'orphan';
export type NoteStates = Record<NoteState, number>;

export interface DocModuleRow {
  key: string;
  name: string;
  endpoint_notes: number;
  states: NoteStates;
  /** Slug de su nota de módulo; `null` si aún no tiene (obligatoria, pero no bloquea nada). */
  module_note: string | null;
  module_note_state: NoteState | null;
}

/** Una nota sin verificar por un cambio, con los endpoints que cambiaron. */
export interface DocReviewItem {
  slug: string;
  /** Clave del módulo, o `null` si la nota no tiene módulo. */
  module: string | null;
  note_state: NoteState;
  change_detected?: boolean;
  pending_endpoints?: {
    id: number;
    method: string;
    path: string;
    reasons: StaleReason[] | string[];
    changed_functions: string[];
  }[];
}

export interface DocNotesService {
  service: string;
  modules: DocModuleRow[];
  without_module: number;
  without_module_states: NoteStates;
  endpoint_notes: number;
  endpoint_note_states: NoteStates;
  modules_total: number;
  modules_with_note: number;
  modules_without_note: number;
  other_notes: Record<string, number>;
  /** Solo con `?service=`. */
  to_review?: DocReviewItem[];
  to_review_total?: number;
}

export interface DocNotes {
  services: DocNotesService[];
  unserviced: Record<string, number>;
}

export interface DocStatusRow {
  id: number;
  method: string;
  path: string;
  summary: string;
  doc_status: DocStatusKind;
  change_detected?: boolean;
  stale_reasons?: StaleReason[];
  /** Dónde cambió el código: la vista o lo que llama directo (`core`), un modelo (`model`) o `baseline` si nunca se comparó. */
  code_scope?: 'core' | 'model' | 'baseline';
  /** Confirmada sin código y nunca comparada (I4): sin verificar, pero no se afirma un cambio. */
  never_compared?: boolean;
  changed_functions?: string[];
  /** `code:deep`: la nota sigue validada, pero cambió código lejano de su ruta (`notice_functions`). */
  notice?: 'code:deep';
  notice_functions?: string[];
  documented_commit?: string;
  head_commit?: string;
}

/** `GET /services/apis/doc-status/` — con `?service=` trae además las listas. */
export interface DocStatus {
  environment: string;
  services: DocServiceStatus[];
  /** Las notas por módulo y por estado (qué notas pueden estar viejas). */
  notes?: DocNotes;
  pending?: DocStatusRow[];
  /** Sin verificar PORQUE su código o contrato cambió desde la validación. */
  changed?: DocStatusRow[];
  /** Validadas, con aviso `code:deep`: cambió código lejano (fase E). */
  noticed?: DocStatusRow[];
  /** Con nota sin verificar y sin cambio detectado (nunca comparadas). */
  unverified?: DocStatusRow[];
  /** Con nota validada. */
  current?: DocStatusRow[];
  orphan_notes?: string[];
}

/** Un día de la tendencia (`GET /services/apis/doc-status/history/`). */
export interface DocHistoryPoint {
  service: string;
  environment: string;
  /** `YYYY-MM-DD`. */
  date: string;
  total: number;
  documented: number;
  current: number;
  pending_analysis: number;
  unverified: number;
  undocumented: number;
  documented_pct: number;
  current_pct: number;
}

export interface DocHistory {
  service: string;
  environment: string;
  days: number;
  points: DocHistoryPoint[];
}

/** `POST /services/apis/doc-status/confirm/`. */
export interface DocConfirmResult {
  service: string;
  slug: string;
  state_before: NoteState;
  state: NoteState | null;
  confirmed_endpoints: { id: number; method: string; path: string }[];
  confirmed_by: string;
  confirmed_at: string;
  commit: string;
  text_changed: false;
  warning?: string;
}
