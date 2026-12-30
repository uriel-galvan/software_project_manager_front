/** La pantalla «Módulos» del Explorador: los símbolos de un módulo y el detalle de uno (`code-graph/module/` y `code-graph/symbol/` del hub). */
import type { CodeRole } from './codegraph';

export type SymbolKind = 'class' | 'function' | 'method';
/** Por qué el hub no trae el índice de código: nunca se publicó, es de otro commit, o el grafo es viejo. */
export type IndexReason = 'not_published' | 'stale' | 'old_graph';

export const SYMBOL_KINDS: readonly SymbolKind[] = ['class', 'function', 'method'];

export interface IndexAvailability {
  isAvailable: boolean;
  reason: IndexReason | null;
  commit: string | null;
}

export interface ModuleSymbol {
  file: string;
  qualname: string;
  kind: SymbolKind;
  line: number;
  endLine: number;
  /** `MÉTODO ruta` de los endpoints que atiende. */
  exposed: string[];
  signature: string;
  /** Primera línea del docstring; vacío si no tiene. */
  doc: string;
  /** Llamadas que hace y cuántas se resolvieron a código del repo; `null` si el índice es de la versión 1. */
  callsTotal: number | null;
  callsResolved: number | null;
}

export interface ModuleSymbolRow extends ModuleSymbol {
  callers: number;
  callees: number;
}

export interface ModuleInfo {
  name: string;
  label: string;
  files: number;
  lines: number;
  classes: number | null;
  functions: number | null;
  methods: number | null;
  endpoints: number | null;
  role: CodeRole | null;
  models: number;
}

export interface ModuleOverview {
  isAvailable: boolean;
  unit: string;
  commit: string;
  info: ModuleInfo;
  detail: IndexAvailability;
  kinds: Partial<Record<SymbolKind, number>>;
  files: Array<{ file: string; symbols: number }>;
  symbols: { total: number; offset: number; limit: number; rows: ModuleSymbolRow[] };
}

export interface SymbolLink {
  file: string;
  qualname: string;
  unit: string;
  /** El módulo (del nivel que se mira) al que pertenece el otro extremo. */
  module: string;
  kind: SymbolKind | null;
  doc: string;
  crossesModule: boolean;
  count: number;
  /** El archivo donde está escrita la llamada, y las líneas (`line` es la primera). */
  callFile: string;
  line: number;
  lines: number[];
}

export interface SymbolFull extends ModuleSymbol {
  unit: string;
  module: string;
  decorators: string[];
  snippet: string;
  truncated: boolean;
  hasSnippet: boolean;
}

/** Un modelo de Django que el símbolo lee o escribe (con su tabla si el inventario de modelos la trae). */
export interface SymbolAccess {
  model: string;
  table: string | null;
  op: 'read' | 'write';
  line: number;
  count: number;
  callFile: string;
}

export interface SymbolDetail {
  isAvailable: boolean;
  detail: IndexAvailability;
  symbol: SymbolFull | null;
  callers: SymbolLink[];
  callersTotal: number;
  callees: SymbolLink[];
  calleesTotal: number;
  accesses: SymbolAccess[];
  calls: { total: number | null; resolved: number | null; unresolved: number | null };
}

export interface ModuleSymbolWire {
  file: string;
  qualname: string;
  kind: SymbolKind;
  line: number;
  end_line: number;
  exposed: string[];
  signature: string;
  doc: string;
  calls_total: number | null;
  calls_resolved: number | null;
  callers?: number;
  callees?: number;
}

export interface ModuleOverviewWire {
  available: boolean;
  unit: string;
  commit?: string;
  info?: Partial<Record<keyof ModuleInfo, unknown>>;
  detail?: { available: boolean; reason: IndexReason | null; commit: string | null };
  kinds?: Partial<Record<SymbolKind, number>>;
  files?: Array<{ file: string; symbols: number }>;
  symbols?: { total: number; offset: number; limit: number; rows: ModuleSymbolWire[] };
}

export interface SymbolAccessWire {
  model: string;
  table: string | null;
  op: 'read' | 'write';
  line: number;
  count: number;
  call_file: string;
}

export interface SymbolLinkWire {
  file: string;
  qualname: string;
  unit: string;
  module: string;
  kind: SymbolKind | null;
  doc: string;
  crosses_module: boolean;
  count: number;
  call_file: string;
  line: number;
  lines: number[];
}

export interface SymbolDetailWire {
  available: boolean;
  detail?: { available: boolean; reason: IndexReason | null; commit: string | null };
  symbol?: ModuleSymbolWire & { unit: string; module: string; decorators: string[]; snippet: string; truncated: boolean; has_snippet: boolean };
  callers?: SymbolLinkWire[];
  callers_total?: number;
  callees?: SymbolLinkWire[];
  callees_total?: number;
  accesses?: SymbolAccessWire[];
  calls?: { total: number | null; resolved: number | null; unresolved: number | null };
}
