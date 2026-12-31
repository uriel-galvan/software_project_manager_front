/**
 * Contratos del modelo de datos relacional de un servicio. Espejan los `TypedDict` de
 * `apis/knowledge/types.py` y las proyecciones de `apis/knowledge/services/datamodel/{serialize,queries}.py`
 * del hub (`docs/12-modelos-relacionales.md`).
 */

export type ModelKind = 'concrete' | 'abstract' | 'proxy' | 'unmanaged';

export type RelationKind = 'fk' | 'o2o' | 'm2m' | 'generic';

/** `local` resuelve a un modelo del servicio; `external` apunta fuera (Django Auth…); `unresolved` no se supo. */
export type RelationScope = 'local' | 'external' | 'unresolved';

export type ConstraintKind = 'unique' | 'check' | 'index';

/** Las tres señales entre módulos. Cada una es su propia arista y nunca se suman. */
export type Signal = 'datos' | 'uso' | 'servicios';

/** Acceso inferido por el método HTTP: una heurística, no un hecho. */
export type EndpointAccess = 'read' | 'write' | 'unknown';

export type ChoiceValue = string | number | boolean | null;

/** Un módulo curado. `null` en un campo `module` es el grupo «sin módulo». */
export interface ModuleRef {
  key: string;
  name: string;
}

/** Un extremo de una arista: un módulo, otro servicio del hub, o `null` (sin módulo). */
export type EdgeNode = ModuleRef | { service: string } | null;

export interface ModelField {
  name: string;
  db_column: string | null;
  type: string;
  base?: string;
  pk: boolean;
  null: boolean;
  unique: boolean;
  index: boolean;
  max_length: number | null;
  default: string | null;
  choices: Array<[ChoiceValue, string]> | null;
  help: string;
  origin: string;
}

export interface ModelRelation {
  field: string;
  kind: RelationKind;
  to: string | null;
  scope: RelationScope;
  on_delete: string | null;
  null: boolean | null;
  related_name: string | null;
  through: string | null;
}

export interface ModelConstraint {
  kind: ConstraintKind;
  name: string;
  fields: string[];
  condition: string;
}

/** Una relación del grafo del servicio o del módulo: `target` es `null` si no resuelve a un modelo vigente. */
export interface GraphRelation extends ModelRelation {
  source: string;
  target: string | null;
}

export interface ModelEndpoint {
  method: string;
  path: string;
  environment: string;
  access: EndpointAccess;
  /** Solo en el documento de módulo; el detalle de un modelo no lo trae. */
  module?: ModuleRef | null;
}

/** Un modelo sin campos, como lo listan el documento de servicio y los vecinos del módulo. */
export interface ModelSummary {
  label: string;
  module: ModuleRef | null;
  table: string | null;
  kind: ModelKind;
  in_code: boolean;
  field_count: number;
  /** Solo donde el documento trae los endpoints (el de módulo): el listado del servicio no los cuenta. */
  endpoint_count?: number;
}

/** Un modelo con campos, restricciones y endpoints (documento de módulo). */
export interface ModelWithFields extends ModelSummary {
  fields: ModelField[];
  constraints: ModelConstraint[];
  endpoints: ModelEndpoint[];
}

export interface DocumentMeta {
  service: string;
  commit: string;
  published_at: string | null;
}

export interface ModuleRow {
  module: ModuleRef | null;
  models: number;
  outgoing: number;
  incoming: number;
}

export interface ModuleEdge {
  source: EdgeNode;
  target: EdgeNode;
  count: number;
  kind: Signal;
}

/** `GET data-model/?vista=servicio` */
export interface ServiceDocument extends DocumentMeta {
  modules: ModuleRow[];
  models: ModelSummary[];
  relations: GraphRelation[];
}

/** `GET data-model/?vista=mapa` */
export interface MapDocument extends DocumentMeta {
  modules: ModuleRow[];
  edges: ModuleEdge[];
}

export type DeclaredLinkKind = 'usa' | 'lee_datos' | 'publica';

export interface DeclaredLink {
  kind: DeclaredLinkKind | string;
  to: string;
  service: string | null;
  module: string | null;
  resolved: boolean;
  note: string;
}

export interface MeaningModelRef {
  label: string;
  in_inventory: boolean;
}

/** La nota `datos` vigente del módulo (`meaning` del documento de módulo; puede ser `null`). */
export interface ModuleMeaning {
  slug: string;
  title: string;
  body: string;
  models: MeaningModelRef[];
  declared_links: DeclaredLink[];
}

/** `GET modules/{clave}/data-model/` */
export interface ModuleDocument extends DocumentMeta {
  module: ModuleRef | null;
  models: ModelWithFields[];
  neighbors: ModelSummary[];
  relations: GraphRelation[];
  edges: ModuleEdge[];
  meaning: ModuleMeaning | null;
}

/** Una fila de `GET models/` (paginada). */
export interface ModelListItem {
  label: string;
  app: string;
  name: string;
  table: string | null;
  kind: ModelKind;
  module: ModuleRef | null;
  suggested_module: string | null;
  in_code: boolean;
  field_count: number;
  relation_count: number;
  hash: string;
  commit: string;
  last_seen_at: string;
}

/** Relación saliente en el detalle de un modelo. */
export interface OutgoingRelation extends ModelRelation {
  /** Label del modelo vigente al que resuelve; `null` si es externa, sin resolver o retirado. */
  target: string | null;
}

export interface IncomingRelation {
  source: string;
  field: string;
  kind: RelationKind;
  on_delete: string | null;
  null: boolean | null;
  related_name: string | null;
  through: string | null;
}

/** `GET models/{label}/` */
export interface ModelDetail {
  label: string;
  app: string;
  name: string;
  table: string | null;
  kind: ModelKind;
  bases: string[];
  doc: string;
  module: ModuleRef | null;
  suggested_module: string | null;
  in_code: boolean;
  hash: string;
  source: { file: string; start: number; end: number };
  commit: string;
  first_seen_at: string;
  last_seen_at: string;
  fields: ModelField[];
  constraints: ModelConstraint[];
  relations: OutgoingRelation[];
  incoming_relations: IncomingRelation[];
  endpoints: ModelEndpoint[];
}

/** Respuesta de `PATCH models/{label}/module/`. */
export interface AssignModuleResult {
  label: string;
  module: ModuleRef | null;
}

/** Qué documento se pide: el global del servicio, su mapa de módulos o un módulo. */
export type DataView = 'servicio' | 'mapa';

/** Filtros de la lista de modelos (se aplican en el cliente sobre el documento de servicio). */
export interface ModelFilters {
  query: string;
  /** Clave de módulo; `''` = todos, `UNASSIGNED_FILTER` = solo los pendientes de asignar. */
  module: string;
  /** `null` = todos; `true` solo vigentes, `false` solo retirados. */
  inCode: boolean | null;
}

/** `GET data-model/link/`: lo que hay detrás de una flecha del mapa de módulos, señal por señal. */
export interface LinkEvidence extends DocumentMeta {
  source: EdgeNode;
  target: EdgeNode;
  datos: Array<{ source_model: string; field: string; target_model: string; on_delete: string | null }>;
  uso: Array<{ method: string; path: string; access: string; models: string[] }>;
  servicios: Array<{ operation: string; target_service: string; method: string; path: string }>;
}

/** Una columna tal como la lee `docpipe schema` del catálogo de Postgres. */
export interface RealColumn {
  name: string;
  type: string;
  not_null: boolean;
  default: string | null;
  is_identity: boolean;
}

/** La tabla de un modelo en UNA base capturada, con su contraste contra el código. */
export interface RealTable {
  database: string;
  captured_at: string;
  schema: string;
  kind: string;
  estimated_rows: number | null;
  columns: RealColumn[];
  indexes: unknown[];
  only_in_db: string[];
  only_in_code: string[];
  fk_only_in_db: string[];
  fk_only_in_code: string[];
}

/** `GET models/{label}/real/` */
export interface ModelRealTables {
  table: string | null;
  databases: RealTable[];
}
