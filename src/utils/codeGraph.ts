/** Funciones puras sobre el grafo de dependencias del código: sin React, probadas aparte. */
import type {
  CodeEdge,
  CodeGraph,
  CodeGraphWire,
  CodeNeighbour,
  CodeUnit,
  UnresolvedKind,
} from '@/types/codegraph';

export function fromWire(wire: CodeGraphWire): CodeGraph {
  return {
    service: wire.service,
    isAvailable: wire.available,
    commit: wire.commit,
    receivedAt: wire.received_at,
    isComplete: wire.complete,
    units: wire.units.map((unit) => ({
      name: unit.name,
      label: unit.label,
      isApp: unit.is_app,
      files: unit.files,
      lines: unit.lines,
      testFiles: unit.test_files,
      models: unit.models,
      external: unit.external,
      unresolvedRelations: unit.unresolved_relations,
      role: unit.role ?? null,
      roleReason: unit.role_reason ?? null,
      unresolvedHidden: unit.unresolved_hidden ?? null,
      unresolvedSamples: unit.unresolved_samples ?? [],
      app: unit.app ?? unit.name,
      kind: unit.kind ?? (unit.is_app ? 'app' : 'package'),
      subpackages: unit.subpackages ?? [],
      testImports: unit.test_imports ?? null,
      env: unit.env ?? null,
      databases: unit.databases ?? null,
      classes: unit.classes ?? null,
      functions: unit.functions ?? null,
      methods: unit.methods ?? null,
      endpoints: unit.endpoints ?? null,
      roleDetected: unit.role_detected ?? null,
      roleOverride: unit.role_override ?? null,
    })),
    edges: wire.edges.map((edge) => ({
      source: edge.source,
      target: edge.target,
      imports: edge.imports,
      deferred: edge.deferred,
      relations: edge.relations,
      migrations: edge.migrations ?? null,
      hidden: edge.hidden ?? null,
      samples: edge.samples,
      relationSamples: edge.relation_samples,
      migrationSamples: edge.migration_samples ?? [],
      hiddenSamples: edge.hidden_samples ?? [],
      samplesOmitted: edge.samples_omitted ?? null,
      importFiles: edge.import_files ?? null,
      symbols: edge.symbols ?? null,
    })),
    cycles: wire.cycles,
    domainCycles: wire.domain_cycles ?? null,
    version: wire.version ?? null,
    level: wire.level ?? 'app',
    hasSubpackages: wire.has_subpackages ?? false,
    snapshotsDiffer: wire.snapshots_differ
      ? { codeGraph: wire.snapshots_differ.code_graph, dataModel: wire.snapshots_differ.data_model } : null,
    documentation: Object.fromEntries(
      Object.entries(wire.documentation ?? {}).map(([unit, docs]) => [
        unit,
        docs.map((doc) => ({
          key: doc.key,
          name: doc.name,
          moduleNote: doc.module_note,
          endpointNotes: doc.endpoint_notes,
          endpoints: doc.endpoints,
          matchedBy: doc.matched_by,
        })),
      ]),
    ),
  };
}

/** Suma de los conteos por fuente (`hidden`, `unresolvedHidden`); `null` si no se calcularon. */
export function countTotal(counts: Partial<Record<UnresolvedKind, number>> | null): number {
  return Object.values(counts ?? {}).reduce((sum, count) => sum + (count ?? 0), 0);
}

/** Factores del peso (AC-D6 del plan de acoplamiento), los mismos que usa el hub para `weight` y `cortes`. */
const WEIGHT_DEFERRED = 0.5;
const WEIGHT_RELATION = 5;
const WEIGHT_MIGRATION = 3;

/**
 * Lo que cuesta cortar una arista: un import dentro de una función vale medio (se mueve sin tocar el arranque) y una
 * FK cinco, una migración tres (obligan a separar la base); cada uso por texto, uno.
 */
export function edgeWeight(edge: CodeEdge): number {
  return (edge.imports - edge.deferred) + WEIGHT_DEFERRED * edge.deferred + WEIGHT_RELATION * edge.relations
    + WEIGHT_MIGRATION * (edge.migrations ?? 0) + countTotal(edge.hidden);
}

/** El grafo trae papeles (v2): se puede separar el negocio de la infraestructura y las herramientas. */
export function hasRoles(graph: CodeGraph): boolean {
  return graph.domainCycles !== null && graph.units.length > 0 && graph.units.every((unit) => unit.role !== null);
}

/** Solo los módulos de negocio, sus dependencias entre sí y sus ciclos (sin infraestructura ni herramientas). */
export function domainOnly(graph: CodeGraph): CodeGraph {
  const domain = new Set(graph.units.filter((unit) => unit.role === 'domain').map((unit) => unit.name));
  return {
    ...graph,
    units: graph.units.filter((unit) => domain.has(unit.name)),
    edges: graph.edges.filter((edge) => domain.has(edge.source) && domain.has(edge.target)),
    cycles: graph.domainCycles ?? [],
  };
}

/** Una arista solo de imports dentro de funciones: acopla, pero no se carga al importar el módulo. */
export function isDeferredOnly(edge: CodeEdge): boolean {
  return edge.relations === 0 && edge.imports > 0 && edge.deferred === edge.imports;
}

export function edgeKey(source: string, target: string): string {
  return `${source}\u2192${target}`;
}

export function edgeIndex(edges: readonly CodeEdge[]): Map<string, CodeEdge> {
  return new Map(edges.map((edge) => [edgeKey(edge.source, edge.target), edge]));
}

/** Módulo → número de su ciclo (desde 1). Los que no están en ninguno no aparecen. */
export function cycleIndex(cycles: readonly string[][]): Map<string, number> {
  const index = new Map<string, number>();
  cycles.forEach((members, position) => members.forEach((member) => index.set(member, position + 1)));
  return index;
}

/** Una arista está en un ciclo si sus dos extremos están en el mismo. */
export function isCycleEdge(cycles: Map<string, number>, source: string, target: string): boolean {
  const group = cycles.get(source);
  return group !== undefined && group === cycles.get(target);
}

export interface Neighbours {
  /** De quién depende el módulo (aristas que salen de él). */
  outgoing: CodeNeighbour[];
  /** Quién depende del módulo (aristas que llegan a él). */
  incoming: CodeNeighbour[];
}

export function neighboursOf(graph: CodeGraph, unit: string): Neighbours {
  const cycles = cycleIndex(graph.cycles);
  const byWeight = (a: CodeNeighbour, b: CodeNeighbour): number =>
    edgeWeight(b.edge) - edgeWeight(a.edge) || a.unit.localeCompare(b.unit);
  const outgoing = graph.edges
    .filter((edge) => edge.source === unit)
    .map((edge) => ({ unit: edge.target, edge, isInCycle: isCycleEdge(cycles, edge.source, edge.target) }));
  const incoming = graph.edges
    .filter((edge) => edge.target === unit)
    .map((edge) => ({ unit: edge.source, edge, isInCycle: isCycleEdge(cycles, edge.source, edge.target) }));
  return { outgoing: outgoing.sort(byWeight), incoming: incoming.sort(byWeight) };
}

export interface GraphTotals {
  units: number;
  edges: number;
  imports: number;
  deferred: number;
  relations: number;
  /** Módulos de los que nadie depende ni dependen de nadie: se pueden mover solos. */
  isolated: number;
  /** `null` en un grafo v1, que no las calculaba. */
  migrations: number | null;
  hidden: number | null;
  unresolvedHidden: number | null;
}

export function graphTotals(graph: CodeGraph): GraphTotals {
  const connected = new Set(graph.edges.flatMap((edge) => [edge.source, edge.target]));
  return {
    units: graph.units.length,
    edges: graph.edges.length,
    imports: graph.edges.reduce((sum, edge) => sum + edge.imports, 0),
    deferred: graph.edges.reduce((sum, edge) => sum + edge.deferred, 0),
    relations: graph.edges.reduce((sum, edge) => sum + edge.relations, 0),
    isolated: graph.units.filter((unit) => !connected.has(unit.name)).length,
    migrations: hasRoles(graph) ? graph.edges.reduce((sum, edge) => sum + (edge.migrations ?? 0), 0) : null,
    hidden: hasRoles(graph) ? graph.edges.reduce((sum, edge) => sum + countTotal(edge.hidden), 0) : null,
    unresolvedHidden: hasRoles(graph)
      ? graph.units.reduce((sum, unit) => sum + countTotal(unit.unresolvedHidden), 0)
      : null,
  };
}

/** Las filas de la matriz: todos los módulos, o solo los que tienen alguna arista. */
export function matrixUnits(graph: CodeGraph, isOnlyConnected: boolean): CodeUnit[] {
  if (!isOnlyConnected) return graph.units;
  const connected = new Set(graph.edges.flatMap((edge) => [edge.source, edge.target]));
  return graph.units.filter((unit) => connected.has(unit.name));
}

export interface CycleExample {
  /** Los módulos del primer ciclo (el más grande). */
  members: string[];
  /** Su dependencia más barata de cortar: la de menos peso; a igual peso, la que tiene más imports en funciones. */
  edge: CodeEdge;
}

/** El ejemplo de la guía: un ciclo real del servicio y por dónde empezar a romperlo. */
export function cycleExample(graph: CodeGraph): CycleExample | null {
  const [members] = graph.cycles;
  if (!members) return null;
  const inside = new Set(members);
  const cheapest = graph.edges
    .filter((edge) => inside.has(edge.source) && inside.has(edge.target))
    .sort((a, b) =>
      edgeWeight(a) - edgeWeight(b)
      || (a.imports - a.deferred) - (b.imports - b.deferred)
      || edgeKey(a.source, a.target).localeCompare(edgeKey(b.source, b.target)));
  const [edge] = cheapest;
  return edge ? { members, edge } : null;
}

/** Total de FK a modelos de fuera del repo (sobre todo el usuario de Django). */
export function externalRelations(unit: CodeUnit): number {
  return Object.values(unit.external).reduce((sum, count) => sum + count, 0);
}

/** Cuántos `archivo:línea` se muestran de una lista; el resto se resume en «y N más». */
export const MAX_SHOWN_SAMPLES = 20;

/** Los que no se muestran: los que pasan de `MAX_SHOWN_SAMPLES` más los que docpipe no guardó (`null`: no se sabe). */
export function samplesNotShown(total: number, omitted: number | null): number {
  return Math.max(0, total - MAX_SHOWN_SAMPLES) + (omitted ?? 0);
}

export interface CodeTotals {
  classes: number;
  functions: number;
  methods: number;
  endpoints: number;
}

/** Cuánto código hay en total (clases, funciones, métodos, endpoints); `null` si el grafo es anterior a la v5 (no se sabe). */
export function codeTotals(graph: CodeGraph): CodeTotals | null {
  const total = (pick: (unit: CodeUnit) => number | null): number | null =>
    graph.units.reduce<number | null>((sum, unit) => {
      const value = pick(unit);
      return sum === null || value === null ? null : sum + value;
    }, 0);
  const classes = total((unit) => unit.classes);
  const functions = total((unit) => unit.functions);
  const methods = total((unit) => unit.methods);
  const endpoints = total((unit) => unit.endpoints);
  return classes === null || functions === null || methods === null || endpoints === null
    ? null : { classes, functions, methods, endpoints };
}

/** Los módulos de los ciclos (cada uno una vez). */
export function modulesInCycles(graph: CodeGraph): number {
  return new Set(graph.cycles.flat()).size;
}

const EDGE_SEPARATOR = '~';

/** `edge=A~B` de la URL → [A, B]; lo que no tenga esa forma, `null`. */
export function parseEdgeParam(value: string | null): [string, string] | null {
  if (!value) return null;
  const cut = value.indexOf(EDGE_SEPARATOR);
  const source = value.slice(0, cut);
  const target = value.slice(cut + 1);
  return cut > 0 && target && source !== target ? [source, target] : null;
}

export function edgeParam(source: string, target: string): string {
  return `${source}${EDGE_SEPARATOR}${target}`;
}
