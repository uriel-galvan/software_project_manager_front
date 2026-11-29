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
  /** Lista de motivos (las guías dicen qué casilla falta o qué error hay); no todo error la trae. */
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
  endpoint_count: number;
  reg_created_at: string;
  reg_updated_at: string;
}

/** `RegMstrDetailSerializer` — `/services/apis/services/{slug}/` */
export interface ServiceDetail extends ServiceSummary {
  hosts: HostAlias[];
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
  call_site: string;
  /** La clave real es `calls_{dias}d`; el cliente la normaliza a `calls_window`. */
  calls_window: number;
  calls_total: number;
  estimated_calls: number;
  errors: number;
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
  avatar_url?: string;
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
  services: string[];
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
  services: string[];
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

/** Veredicto de un endpoint (`documentacion_pendiente` / `/doc-status/`). */
export type DocStatusKind = 'missing' | 'current' | 'stale' | 'unverified';
/** Por qué una nota quedó desfasada: cambió el contrato y/o el código. */
export type StaleReason = 'contract' | 'code';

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
  /** Con nota, valga o no. */
  documented: number;
  /** Sin nota (sin documentar). */
  pending: number;
  /** Con nota cuyo contrato o código cambió: `pending_analysis` y `stale` son lo mismo. */
  stale: number;
  unverified: number;
  /** Con nota que se pudo comprobar y sigue al día. */
  current: number;
  orphan_notes: number;
  pending_analysis: number;
  documented_pct: number;
  current_pct: number;
  unattributed: Unattributed;
}

/** Estado de una nota de endpoint vigente. */
export type NoteState = 'current' | 'pending_review' | 'unverified' | 'orphan';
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

/** Una nota pendiente de revisión, con los endpoints que la vuelven pendiente. */
export interface DocReviewItem {
  slug: string;
  /** Clave del módulo, o `null` si la nota no tiene módulo. */
  module: string | null;
  note_state: NoteState;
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
  stale_reasons?: StaleReason[];
  changed_functions?: string[];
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
  stale?: DocStatusRow[];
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

/* ── guías de uso (fase 3 del plan de guías flexibles) ─────── */

export type GuideStatus = 'draft' | 'published' | 'obsolete';

/* ── vigencia de las guías publicadas (fase 4) ─────────────── */

/** Una guía publicada es `current` o `pending_review`; las demás conservan su estado guardado. */
export type VigenciaState = 'current' | 'pending_review' | 'draft' | 'obsolete';

export type VigenciaCauseKind = 'endpoint_changed' | 'endpoint_retired' | 'front_changed';

/** El último evento que validó la guía: publicar o reconfirmar. */
export interface VigenciaValidated {
  kind: 'publish' | 'confirm';
  origin: 'web' | 'mcp';
  by: string;
  at: string;
  comment: string;
}

/** `presenters.vigencia_summary`: lo corto, para listas. */
export interface Vigencia {
  state: VigenciaState;
  causes: VigenciaCauseKind[];
  validated: VigenciaValidated | null;
}

export interface VigenciaEndpointRef {
  id: number;
  method: string;
  path: string;
  operation_id: string;
}

/** Un paso (o bloque de texto) de la guía que menciona el endpoint afectado. */
export interface VigenciaStep {
  section: string | null;
  title: string;
  step?: number;
  block?: string;
  text: string;
}

export interface EndpointChangedCause {
  kind: 'endpoint_changed';
  endpoint: VigenciaEndpointRef;
  /** JSON del contrato: grandes, la pantalla solo muestra `changed`. */
  contract_was: unknown;
  contract_now: unknown;
  changed: string[];
  contract_hash_now: string;
  steps: VigenciaStep[];
}

export interface EndpointRetiredCause {
  kind: 'endpoint_retired';
  endpoint: VigenciaEndpointRef;
  retired_at: string;
  steps: VigenciaStep[];
  action: string;
}

export interface FrontChangedCause {
  kind: 'front_changed';
  repo: string;
  validated_commit: string;
  reported_commit: string;
  files: string[];
  files_in_guide: string[];
  at: string | null;
  by: string;
  reason: string;
  action: string;
}

/** Unión discriminada por `kind`: el detalle de cada causa de que una guía esté pendiente. */
export type VigenciaCause = EndpointChangedCause | EndpointRetiredCause | FrontChangedCause;

/** `vigencia_detalle` de `GET guides/{id}/`. */
export interface VigenciaDetalle {
  state: VigenciaState;
  causes: VigenciaCause[];
  validated: (VigenciaValidated & { reviewed?: Record<string, unknown>; front_commit?: string }) | null;
}

/** `presenters.guide_summary` — `GET /services/apis/guides/`. */
export interface GuideSummary {
  id: number;
  service: string;
  slug: string;
  title: string;
  status: GuideStatus;
  metadata: Record<string, unknown>;
  published_revision: number | null;
  draft_revision: number | null;
  /** `null` si no hay borrador. */
  draft_valid: boolean | null;
  template: string | null;
  updated_at: string;
  vigencia: Vigencia;
  /** Solo en la búsqueda híbrida (`?q=`): por qué canal salió la guía. */
  channels?: ('lexico' | 'vectorial')[];
}

export interface GuideTemplateRef {
  slug: string;
  scope: 'hub' | 'service';
  version: number;
}

/** `presenters.revision_summary`. */
export interface GuideRevisionSummary {
  number: number;
  title: string;
  template: GuideTemplateRef | null;
  origin: 'mcp' | 'web';
  author: string;
  valid: boolean;
  errors: number;
  endpoints: number[];
  front_commit: string;
  created_at: string;
}

export type GuideEventKind = 'publish' | 'confirm' | 'mark_pending' | 'obsolete' | 'discard';

/** `presenters.event_dict` — la bitácora de una guía. */
export interface GuideEvent {
  id: number;
  kind: GuideEventKind;
  origin: 'mcp' | 'web';
  by: string;
  at: string;
  revision: number | null;
  checklist: Record<string, boolean>;
  comment: string;
  reviewed: Record<string, unknown>;
  front_commit: string;
}

/** Una casilla de la lista de verificación; el backend manda el texto. */
export interface ChecklistItem {
  key: string;
  label: string;
}

/** `presenters.guide_detail` — `GET /guides/{id}/` y la respuesta de publicar, descartar, obsoleta, reconfirmar y marcar pendiente. */
export interface GuideDetail extends GuideSummary {
  revisions: GuideRevisionSummary[];
  events: GuideEvent[];
  assets: number;
  checklist: ChecklistItem[];
  /** Detalle completo de cada causa de vigencia (lo que cambió y los pasos afectados). */
  vigencia_detalle: VigenciaDetalle;
}

export interface GuideValidationError {
  ruta: string;
  regla: string;
  mensaje: string;
}

export interface GuideRevisionAsset {
  id: number;
  asset: string;
  alt: string;
  mime: string;
  width: number | null;
  height: number | null;
}

/** `presenters.revision_detail` — `GET /guides/{id}/revisions/{n}/`. */
export interface GuideRevisionDetail extends GuideRevisionSummary {
  guide: number;
  content: Record<string, unknown>;
  validation_errors: GuideValidationError[];
  /** Lo que impediría publicarla hoy. */
  problems: string[];
  front_repo: string;
  front_files: string[];
  metadata: Record<string, unknown>;
  assets: GuideRevisionAsset[];
  /** Documento HTML completo y saneado: va a un `iframe` con `srcDoc` y `sandbox=""`. */
  html: string;
}

/** `presenters.template_summary` — `GET /guide-templates/`. */
export interface GuideTemplate {
  slug: string;
  name: string;
  description: string;
  scope: 'hub' | 'service';
  service: string | null;
  active: boolean;
  version: number | null;
  sections: string[];
  required_sections: string[];
}

export type FrontendFramework = 'angular' | 'react' | 'otro';

/** `FrontendSerializer` — `GET/PUT /services/{slug}/frontend/`. */
export interface FrontendInfo {
  service: string;
  framework: FrontendFramework;
  backends: string[];
  updated_at: string;
}

export interface FrontendInput {
  framework: FrontendFramework;
  backends: string[];
}

export interface PublishInput {
  checklist: Record<string, boolean>;
  comment?: string;
}
