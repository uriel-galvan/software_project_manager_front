/**
 * Qué nodos y flechas del grafo de dependencias se dibujan en el mapa de módulos, sin React: umbral de importaciones,
 * módulos sin conexión, búsqueda y «solo este módulo y sus vecinos». Lo que sale aquí lo distribuye ELK (`elkLayout.ts`)
 * y lo dibuja React Flow (`DependencyFlow.tsx`).
 */
import type { CodeEdge, CodeGraph, CodeRole, CodeUnit } from '@/types/codegraph';
import { cycleIndex, edgeKey, edgeWeight, isCycleEdge, isDeferredOnly } from '@/utils/codeGraph';

export const NODE_HEIGHT = 34;
const CHAR_WIDTH = 7.2;
const NODE_PADDING = 28;
const MIN_NODE_WIDTH = 84;
/** Umbrales del selector «Mostrar»: 0 = todas las dependencias. */
export const IMPORT_THRESHOLDS: readonly number[] = [0, 5, 10, 20];
/** Desde este número de módulos conviene el modo «solo este módulo y sus vecinos». */
export const BIG_GRAPH = 40;

export interface FlowNodeSpec {
  id: string;
  label: string;
  width: number;
  height: number;
  role: CodeRole | null;
  /** Número del ciclo (desde 1) al que pertenece, o `null`. */
  cycle: number | null;
  isDocumented: boolean;
  /** La búsqueda lo encontró. */
  isMatch: boolean;
}

export interface FlowEdgeSpec {
  id: string;
  source: string;
  target: string;
  imports: number;
  deferred: number;
  relations: number;
  /** Grosor de la flecha: crece con imports + FK (de 1 a 4). */
  strokeWidth: number;
  isCycle: boolean;
  isDeferredOnly: boolean;
}

export interface FlowModel {
  nodes: FlowNodeSpec[];
  edges: FlowEdgeSpec[];
  /** Cuántas dependencias dejó fuera el umbral. */
  hiddenEdges: number;
  /** Cuántos módulos coinciden con la búsqueda (todos si no se buscó nada). */
  matches: number;
  /** El servicio tiene muchos módulos (`BIG_GRAPH`): el mapa se simplifica hasta que se elige uno. */
  isBig: boolean;
}

export interface FlowModelOptions {
  /** Solo se dibujan las dependencias con al menos estas importaciones. */
  minImports: number;
  /** Quita los módulos que se quedan sin ninguna flecha. */
  isOnlyConnected: boolean;
  query: string;
  /** Si se da, solo ese módulo y sus vecinos directos. */
  focusUnit: string | null;
  documented: ReadonlySet<string>;
}

export function nodeWidth(label: string): number {
  return Math.max(MIN_NODE_WIDTH, Math.ceil(label.length * CHAR_WIDTH) + NODE_PADDING);
}

export function strokeWidthFor(edge: CodeEdge): number {
  return Math.min(4, 1 + Math.log2(Math.max(1, edgeWeight(edge))));
}

export function matchesQuery(unit: CodeUnit, query: string): boolean {
  const needle = query.trim().toLowerCase();
  return !needle || unit.name.toLowerCase().includes(needle) || unit.label.toLowerCase().includes(needle);
}

export function buildFlowModel(graph: CodeGraph, options: FlowModelOptions): FlowModel {
  const cycles = cycleIndex(graph.cycles);
  // Las flechas de un ciclo nunca se ocultan por el umbral: son lo primero que hay que cortar.
  const kept = graph.edges.filter(
    (edge) => edge.imports >= options.minImports || isCycleEdge(cycles, edge.source, edge.target));
  const scoped = options.focusUnit
    ? kept.filter((edge) => edge.source === options.focusUnit || edge.target === options.focusUnit)
    : kept;
  const connected = new Set(scoped.flatMap((edge) => [edge.source, edge.target]));
  const units = graph.units.filter((unit) => {
    if (options.focusUnit) return unit.name === options.focusUnit || connected.has(unit.name);
    return !options.isOnlyConnected || connected.has(unit.name);
  });
  const names = new Set(units.map((unit) => unit.name));
  return {
    nodes: [...units].sort((a, b) => a.name.localeCompare(b.name)).map((unit) => ({
      id: unit.name,
      label: unit.label,
      width: nodeWidth(unit.label),
      height: NODE_HEIGHT,
      role: unit.role,
      cycle: cycles.get(unit.name) ?? null,
      isDocumented: options.documented.has(unit.name),
      isMatch: matchesQuery(unit, options.query),
    })),
    edges: scoped.filter((edge) => names.has(edge.source) && names.has(edge.target)).map((edge) => ({
      id: edgeKey(edge.source, edge.target),
      source: edge.source,
      target: edge.target,
      imports: edge.imports,
      deferred: edge.deferred,
      relations: edge.relations,
      strokeWidth: strokeWidthFor(edge),
      isCycle: isCycleEdge(cycles, edge.source, edge.target),
      isDeferredOnly: isDeferredOnly(edge),
    })),
    hiddenEdges: graph.edges.length - kept.length,
    matches: units.filter((unit) => matchesQuery(unit, options.query)).length,
    isBig: graph.units.length >= BIG_GRAPH,
  };
}

/** Los módulos unidos al elegido por una flecha (en cualquier sentido), él incluido. */
export function relatedNodes(edges: readonly FlowEdgeSpec[], unit: string): Set<string> {
  const related = new Set<string>([unit]);
  for (const edge of edges) {
    if (edge.source === unit) related.add(edge.target);
    if (edge.target === unit) related.add(edge.source);
  }
  return related;
}

/** Con muchos módulos, el mapa arranca sin las dependencias de 1 a 4 importaciones (las de ciclos siempre salen). */
export function defaultThreshold(unitCount: number): number {
  return unitCount >= BIG_GRAPH ? 5 : 0;
}

/** El umbral que se lee de la URL: solo los del selector; sin valor (o con uno raro), el de omisión. */
export function parseThreshold(value: string | null, unitCount: number): number {
  if (value === null) return defaultThreshold(unitCount);
  const parsed = Number(value);
  return IMPORT_THRESHOLDS.includes(parsed) ? parsed : defaultThreshold(unitCount);
}
