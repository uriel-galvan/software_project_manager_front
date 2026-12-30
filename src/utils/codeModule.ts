/** Del cable (snake_case) a la pantalla «Módulos»: sin React, probado aparte. */
import type {
  IndexAvailability, ModuleInfo, ModuleOverview, ModuleOverviewWire, ModuleSymbol, ModuleSymbolRow, ModuleSymbolWire,
  SymbolAccess, SymbolAccessWire, SymbolDetail, SymbolDetailWire, SymbolLink, SymbolLinkWire,
} from '@/types/codeModule';
import type { CodeRole } from '@/types/codegraph';

const NOT_AVAILABLE: IndexAvailability = { isAvailable: false, reason: 'not_published', commit: null };

function numberOrNull(value: unknown): number | null {
  return typeof value === 'number' ? value : null;
}

function availability(wire: { available: boolean; reason: IndexAvailability['reason']; commit: string | null } | undefined): IndexAvailability {
  return wire ? { isAvailable: wire.available, reason: wire.reason, commit: wire.commit } : NOT_AVAILABLE;
}

export function symbolFromWire(wire: ModuleSymbolWire): ModuleSymbol {
  return {
    file: wire.file, qualname: wire.qualname, kind: wire.kind, line: wire.line, endLine: wire.end_line,
    exposed: wire.exposed, signature: wire.signature, doc: wire.doc, callsTotal: wire.calls_total,
    callsResolved: wire.calls_resolved,
  };
}

function rowFromWire(wire: ModuleSymbolWire): ModuleSymbolRow {
  return { ...symbolFromWire(wire), callers: wire.callers ?? 0, callees: wire.callees ?? 0 };
}

function infoFromWire(wire: ModuleOverviewWire): ModuleInfo {
  const info = wire.info ?? {};
  return {
    name: typeof info.name === 'string' ? info.name : wire.unit,
    label: typeof info.label === 'string' ? info.label : wire.unit,
    files: numberOrNull(info.files) ?? 0,
    lines: numberOrNull(info.lines) ?? 0,
    classes: numberOrNull(info.classes),
    functions: numberOrNull(info.functions),
    methods: numberOrNull(info.methods),
    endpoints: numberOrNull(info.endpoints),
    role: typeof info.role === 'string' ? (info.role as CodeRole) : null,
    models: numberOrNull(info.models) ?? 0,
  };
}

/** `null` si el servicio aún no tiene grafo publicado. */
export function moduleOverviewFromWire(wire: ModuleOverviewWire): ModuleOverview | null {
  if (!wire.available) return null;
  return {
    isAvailable: true,
    unit: wire.unit,
    commit: wire.commit ?? '',
    info: infoFromWire(wire),
    detail: availability(wire.detail),
    kinds: wire.kinds ?? {},
    files: wire.files ?? [],
    symbols: {
      total: wire.symbols?.total ?? 0, offset: wire.symbols?.offset ?? 0, limit: wire.symbols?.limit ?? 0,
      rows: (wire.symbols?.rows ?? []).map(rowFromWire),
    },
  };
}

export function accessFromWire(wire: SymbolAccessWire): SymbolAccess {
  return { model: wire.model, table: wire.table, op: wire.op, line: wire.line, count: wire.count, callFile: wire.call_file };
}

function linkFromWire(wire: SymbolLinkWire): SymbolLink {
  return {
    file: wire.file, qualname: wire.qualname, unit: wire.unit, module: wire.module, kind: wire.kind, doc: wire.doc,
    crossesModule: wire.crosses_module, count: wire.count, callFile: wire.call_file, line: wire.line, lines: wire.lines,
  };
}

/** `null` si el servicio aún no tiene grafo publicado. */
export function symbolDetailFromWire(wire: SymbolDetailWire): SymbolDetail | null {
  if (!wire.available) return null;
  const symbol = wire.symbol;
  return {
    isAvailable: true,
    detail: availability(wire.detail),
    symbol: symbol ? {
      ...symbolFromWire(symbol), unit: symbol.unit, module: symbol.module, decorators: symbol.decorators,
      snippet: symbol.snippet, truncated: symbol.truncated, hasSnippet: symbol.has_snippet,
    } : null,
    callers: (wire.callers ?? []).map(linkFromWire),
    callersTotal: wire.callers_total ?? 0,
    callees: (wire.callees ?? []).map(linkFromWire),
    calleesTotal: wire.callees_total ?? 0,
    accesses: (wire.accesses ?? []).map(accessFromWire),
    calls: wire.calls ?? { total: null, resolved: null, unresolved: null },
  };
}

/** `sym=archivo::Nombre.calificado` de la URL → [archivo, nombre]; lo que no tenga esa forma, `null`. */
export function parseSymbolParam(value: string | null): [string, string] | null {
  if (!value) return null;
  const cut = value.indexOf('::');
  const file = value.slice(0, cut);
  const name = value.slice(cut + 2);
  return cut > 0 && name ? [file, name] : null;
}

export function symbolParam(file: string, qualname: string): string {
  return `${file}::${qualname}`;
}

/** Cuántas llamadas del símbolo no se pudieron resolver (`null` si el índice no lo dice). */
export function unresolvedCalls(symbol: Pick<ModuleSymbol, 'callsTotal' | 'callsResolved'>): number | null {
  return symbol.callsTotal === null || symbol.callsResolved === null ? null : symbol.callsTotal - symbol.callsResolved;
}

/** El nombre corto de un símbolo (lo que va después del último punto). */
export function shortSymbolName(qualname: string): string {
  return qualname.split('.').slice(-1)[0] ?? qualname;
}

/** El texto de «Copiar» de un símbolo: su ubicación y su fragmento. */
export function symbolAsText(file: string, line: number, qualname: string, snippet: string): string {
  return `${file}:${line} ${qualname}\n\n${snippet}`.trimEnd();
}
