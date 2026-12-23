/** Dependencias entre los módulos del código de un servicio (`apis/knowledge/services/code_graph.py` del hub). */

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
  /** Relaciones cuyo destino el análisis no resolvió (p. ej. `get_user_model()`). */
  unresolvedRelations: number;
}

export interface CodeEdge {
  source: string;
  target: string;
  imports: number;
  /** De esos imports, los escritos dentro de una función. */
  deferred: number;
  relations: number;
  samples: string[];
  relationSamples: string[];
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
}

export interface CodeEdgeWire {
  source: string;
  target: string;
  imports: number;
  deferred: number;
  relations: number;
  samples: string[];
  relation_samples: string[];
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
}

/** Un vecino de un módulo: el otro extremo de una arista, con sus conteos. */
export interface CodeNeighbour {
  unit: string;
  edge: CodeEdge;
  isInCycle: boolean;
}
