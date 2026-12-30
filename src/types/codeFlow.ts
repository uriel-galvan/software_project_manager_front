/** La pantalla «Flujos» del Explorador: lo que pasa cuando alguien llama a un endpoint (`code-graph/flows/` y `code-graph/flow/` del hub). */
import type { IndexAvailability, IndexReason, SymbolAccess, SymbolAccessWire, SymbolKind } from './codeModule';

export type FlowRole = 'entrada' | 'permiso' | 'datos' | 'salida' | 'logica';
export const FLOW_ROLES: readonly FlowRole[] = ['entrada', 'permiso', 'datos', 'salida', 'logica'];
export type DescriptionSource = 'note' | 'docstring' | null;

export interface FlowOperation {
  /** `MÉTODO ruta`, como lo nombra el hub. */
  operation: string;
  method: string;
  route: string;
  file: string;
  qualname: string;
  module: string;
  /** La nota del endpoint si existe; si no, la primera línea del docstring; si no, vacío. */
  description: string;
  descriptionSource: DescriptionSource;
  note: string | null;
}

export interface FlowOperations {
  isAvailable: boolean;
  detail: IndexAvailability;
  total: number;
  offset: number;
  limit: number;
  operations: FlowOperation[];
}

/** Lo que un paso lee o escribe: el mismo dato que da el detalle de un símbolo. */
export type DataAccess = SymbolAccess;

export interface FlowCut {
  /** `depth`: el flujo llegó al tope de saltos; `steps`: al tope de pasos. */
  reason: 'depth' | 'steps';
  more: number;
  file: string;
  line: number;
}

export interface FlowStep {
  index: number;
  parent: number | null;
  depth: number;
  file: string;
  qualname: string;
  module: string;
  kind: SymbolKind | null;
  line: number | null;
  endLine: number | null;
  signature: string;
  doc: string;
  snippet: string;
  truncated: boolean;
  role: FlowRole;
  crossesModule: boolean;
  callLine: number | null;
  callFile: string | null;
  callCount: number | null;
  repeats: number;
  accesses: DataAccess[];
  unresolved: number | null;
  cut: FlowCut | null;
}

export interface FlowTouch {
  model: string;
  table: string | null;
  steps: number[];
}

export interface FlowSummary {
  steps: number;
  depth: number;
  modules: string[];
  crossings: number;
  reads: FlowTouch[];
  writes: FlowTouch[];
  roles: Record<FlowRole, number>;
  cuts: Array<FlowCut & { index: number }>;
  unresolvedCalls: number;
}

export interface FlowDetail {
  isAvailable: boolean;
  detail: IndexAvailability;
  operation: string;
  description: string;
  descriptionSource: DescriptionSource;
  note: string | null;
  steps: FlowStep[];
  summary: FlowSummary;
  maxDepth: number;
  maxSteps: number;
}

// --- Lo que manda el hub (snake_case) ---------------------------------------------------------------------------

export interface FlowOperationWire {
  operation: string;
  method: string;
  route: string;
  file: string;
  qualname: string;
  module: string;
  description: string;
  description_source: DescriptionSource;
  note: string | null;
}

export interface FlowOperationsWire {
  available: boolean;
  detail?: { available: boolean; reason: IndexReason | null };
  total?: number;
  offset?: number;
  limit?: number;
  operations?: FlowOperationWire[];
}

export interface FlowStepWire {
  index: number;
  parent: number | null;
  depth: number;
  file: string;
  qualname: string;
  module: string;
  kind: SymbolKind | null;
  line: number | null;
  end_line: number | null;
  signature: string;
  doc: string;
  snippet: string;
  truncated: boolean;
  role: FlowRole;
  crosses_module: boolean;
  call_line: number | null;
  call_file: string | null;
  call_count: number | null;
  repeats: number;
  accesses: SymbolAccessWire[];
  calls: { total: number | null; resolved: number | null; unresolved: number | null };
  cut: FlowCut | null;
}

export interface FlowDetailWire {
  available: boolean;
  detail?: { available: boolean; reason: IndexReason | null };
  operation?: string;
  description?: string;
  description_source?: DescriptionSource;
  note?: string | null;
  steps?: FlowStepWire[];
  summary?: {
    steps: number; depth: number; modules: string[]; crossings: number; reads: FlowTouch[]; writes: FlowTouch[];
    roles: Record<FlowRole, number>; cuts: Array<FlowCut & { index: number }>; unresolved_calls: number;
  };
  limits?: { max_depth: number; max_steps: number };
}
