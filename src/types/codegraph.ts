/** Dependencias entre los módulos del código de un servicio (`apis/knowledge/services/code_graph.py` del hub). */

/** Papel de un módulo (grafo v2): negocio, infraestructura del proyecto o herramientas de apoyo. */
export type CodeRole = 'domain' | 'infra' | 'tooling';

/** De dónde sale una dependencia que no es un import ni una FK: algo que el código nombra con texto literal. */
export type HiddenKind = 'get_model' | 'user_model' | 'celery' | 'importlib' | 'raw_sql' | 'shared_table' | 'urls';

/** Lo que solo sale como pendiente de un módulo (grafo v4): una variable de entorno armada o un router ilegible. */
export type UnresolvedKind = HiddenKind | 'env' | 'router';

export const HIDDEN_KINDS: readonly HiddenKind[] = [
  'get_model', 'user_model', 'celery', 'importlib', 'raw_sql', 'shared_table', 'urls',
];

/** Qué es una unidad (grafo v4): una app de Django, un subpaquete de una app o un paquete suelto. */
export type CodeUnitKind = 'app' | 'subpackage' | 'package';

/** A qué nivel sirve el hub el grafo: subpaquetes sumados en su app (por omisión) o por separado. */
export type CodeGraphLevel = 'app' | 'subpackage';

export interface CodeUnit {
  /** Paquete Python: `apis.vales`. */
  name: string;
  /** App label de Django, o el último tramo del paquete. */
  label: string;
  isApp: boolean;
  files: number;
  lines: number;
  testFiles: number;
  models: number;
  /** FK a modelos de fuera del repo (`settings.AUTH_USER_MODEL`) → cuántas. */
  external: Record<string, number>;
  /** Relaciones cuyo destino el análisis no resolvió (armadas al ejecutar). */
  unresolvedRelations: number;
  /** `null` = la corrida es de un docpipe que aún no calculaba papeles (grafo v1). */
  role: CodeRole | null;
  /** La regla que decidió el papel (`settings`, `name:docs`…). */
  roleReason: string | null;
  /** Usos por texto que no se pudieron resolver, por fuente; `null` = grafo v1. */
  unresolvedHidden: Partial<Record<UnresolvedKind, number>> | null;
  unresolvedSamples: string[];
  /** La app que la contiene (ella misma si no es un subpaquete). */
  app: string;
  kind: CodeUnitKind;
  /** Por app: los subpaquetes que se sumaron en ella. */
  subpackages: string[];
  /** Módulo → imports que le hacen las pruebas de este (no es dependencia); `null` = grafo anterior a v4. */
  testImports: Record<string, number> | null;
  /** Variables de entorno que lee; `null` = grafo anterior a v4. */
  env: string[] | null;
  /** Bases a las que lo mandan los routers; `null` = grafo anterior a v4. */
  databases: string[] | null;
  /** Cuánto código tiene, sin pruebas (grafo v5); `null` = grafo anterior, no se sabe (no es cero). */
  classes: number | null;
  functions: number | null;
  methods: number | null;
  /** Endpoints cuya vista está en el módulo (grafo v5). */
  endpoints: number | null;
  /** Si una persona o un agente corrigió el papel (AC-D5): lo que había decidido el analizador. */
  roleDetected: CodeRole | null;
  roleOverride: CodeRoleOverride | null;
}

/** Corrección manual del papel de un módulo, guardada en el hub. */
export interface CodeRoleOverride {
  unit: string;
  role: CodeRole;
  reason: string;
  by: string;
  at: string;
}

/** El mapa de datos que se sirve es de otro commit que el grafo de código. */
export interface CodeSnapshotsDiffer {
  codeGraph: string;
  dataModel: string;
}

export interface CodeEdge {
  source: string;
  target: string;
  imports: number;
  /** De esos imports, los escritos dentro de una función. */
  deferred: number;
  relations: number;
  /** Dependencias entre migraciones; `null` = grafo v1. */
  migrations: number | null;
  /** Usos por texto literal, por fuente; `null` = grafo v1. */
  hidden: Partial<Record<HiddenKind, number>> | null;
  samples: string[];
  relationSamples: string[];
  migrationSamples: string[];
  hiddenSamples: string[];
  /** `archivo:línea` que no cupieron en el tope de docpipe; `null` = grafo anterior a v3 (guardaba solo ejemplos). */
  samplesOmitted: number | null;
  /** Archivos distintos donde se escribe el import (grafo v5); `null` = no se sabe. */
  importFiles: number | null;
  /** Nombre importado (relativo al módulo destino) → veces; los más usados. `null` = grafo anterior a v3. */
  symbols: Record<string, number> | null;
}

export interface CodeGraph {
  service: string;
  /** `false` = ningún `docpipe check` lo ha publicado (o fue uno viejo, sin grafo). */
  isAvailable: boolean;
  commit: string;
  receivedAt: string | null;
  /** `INSTALLED_APPS` se resolvió entero. */
  isComplete: boolean;
  units: CodeUnit[];
  edges: CodeEdge[];
  /** Grupos de módulos que dependen unos de otros en círculo. */
  cycles: string[][];
  /** Los ciclos solo entre módulos de negocio; `null` = grafo v1, sin papeles. */
  domainCycles: string[][] | null;
  /** Versión del grafo que mandó docpipe; `null` si no hay grafo. */
  version: number | null;
  level: CodeGraphLevel;
  /** El grafo trae subpaquetes (v4): se pueden ver por separado. */
  hasSubpackages: boolean;
  snapshotsDiffer: CodeSnapshotsDiffer | null;
  /** Nombre de la unidad → los módulos documentados del hub que le corresponden (ausente = ninguno). */
  documentation: Record<string, CodeUnitDoc[]>;
}

/** Cómo se supo que un módulo documentado corresponde a una unidad del código. */
export type CodeDocMatch = 'endpoints' | 'name';

/** Un módulo documentado del hub (`regd20_module`) que corresponde a una unidad del código. */
export interface CodeUnitDoc {
  key: string;
  name: string;
  /** Slug de su nota de módulo vigente; `null` si aún no la tiene. */
  moduleNote: string | null;
  endpointNotes: number;
  /** De sus endpoints, cuántos tienen la vista en esta unidad (0 si se enlazó por nombre). */
  endpoints: number;
  matchedBy: CodeDocMatch;
}

export interface CodeUnitDocWire {
  key: string;
  name: string;
  module_note: string | null;
  endpoint_notes: number;
  endpoints: number;
  matched_by: CodeDocMatch;
}

/** Forma en el cable (snake_case), tal como la sirve el hub. */
export interface CodeUnitWire {
  name: string;
  label: string;
  is_app: boolean;
  files: number;
  lines: number;
  test_files: number;
  models: number;
  external: Record<string, number>;
  unresolved_relations: number;
  /** Desde el grafo v2. */
  role?: CodeRole | null;
  role_reason?: string | null;
  unresolved_hidden?: Partial<Record<UnresolvedKind, number>> | null;
  unresolved_samples?: string[];
  /** Desde el grafo v4. */
  app?: string;
  kind?: CodeUnitKind;
  subpackages?: string[];
  test_imports?: Record<string, number> | null;
  env?: string[] | null;
  databases?: string[] | null;
  /** Desde el grafo v5. */
  classes?: number | null;
  functions?: number | null;
  methods?: number | null;
  endpoints?: number | null;
  role_detected?: CodeRole;
  role_override?: CodeRoleOverride;
}

export interface CodeEdgeWire {
  source: string;
  target: string;
  imports: number;
  deferred: number;
  relations: number;
  samples: string[];
  relation_samples: string[];
  /** Desde el grafo v2. */
  migrations?: number | null;
  hidden?: Partial<Record<HiddenKind, number>> | null;
  migration_samples?: string[];
  hidden_samples?: string[];
  /** Desde el grafo v3. */
  samples_omitted?: number | null;
  symbols?: Record<string, number> | null;
  /** Desde el grafo v5. */
  import_files?: number | null;
}

export interface CodeGraphWire {
  service: string;
  available: boolean;
  commit: string;
  received_at: string | null;
  complete: boolean;
  units: CodeUnitWire[];
  edges: CodeEdgeWire[];
  cycles: string[][];
  /** Un hub anterior al grafo v2 no los manda. */
  domain_cycles?: string[][] | null;
  version?: number | null;
  /** Un hub anterior a la fase C no los manda. */
  level?: CodeGraphLevel;
  has_subpackages?: boolean;
  snapshots_differ?: { code_graph: string; data_model: string } | null;
  /** Un hub anterior a la documentación por unidad no lo manda. */
  documentation?: Record<string, CodeUnitDocWire[]>;
}

/** Un vecino de un módulo: el otro extremo de una arista, con sus conteos. */
export interface CodeNeighbour {
  unit: string;
  edge: CodeEdge;
  isInCycle: boolean;
}

/** Quién declaró que la lista de frontends consumidores está completa (I2), y si sigue valiendo. */
export interface ConsumerDeclaration {
  by: string;
  at: string;
  reason: string;
  consumers: string[];
  /** `false`: apareció un consumidor después de declarar. */
  valid: boolean;
}

export type ConsumerPartialReason = 'no_declaration' | 'new_consumer' | 'not_analyzed';

/** Cobertura de los frontends que pueden llamar a un backend; `unused` solo se dice con `full`. */
export interface ConsumerCoverage {
  analyzed: string[];
  notAnalyzed: string[];
  coverage: 'full' | 'partial';
  reason: ConsumerPartialReason | null;
  declaration: ConsumerDeclaration | null;
}

export interface ConsumerCoverageWire {
  analyzed: string[];
  not_analyzed: string[];
  coverage: 'full' | 'partial';
  reason?: ConsumerPartialReason;
  declaration?: ConsumerDeclaration;
}
