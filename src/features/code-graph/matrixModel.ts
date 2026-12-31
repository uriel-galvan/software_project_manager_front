/** Modelo puro de la matriz de dependencias: orden, celdas con su peso e intensidad, totales por fila y pares. */
import type { CodeEdge, CodeUnit } from '@/types/codegraph';
import { cycleIndex, edgeKey, edgeWeight, isCycleEdge, isDeferredOnly } from '@/utils/codeGraph';

export type MatrixOrder = 'name' | 'weight';
export type MatrixMode = 'grid' | 'pairs';

export interface MatrixCell {
  source: string;
  target: string;
  edge: CodeEdge;
  weight: number;
  isCycle: boolean;
  isDeferred: boolean;
  /** Intensidad del color, 0–100 (escala logarítmica entre la celda más liviana y la más pesada). */
  heat: number;
}

export interface MatrixModel {
  units: CodeUnit[];
  cells: Map<string, MatrixCell>;
  /** Lo que pesa todo lo que cada módulo usa (la suma de su fila). */
  totals: Map<string, number>;
  min: number;
  max: number;
}

export interface PairSummary {
  a: string;
  b: string;
  /** Peso de a → b y de b → a (0 si esa dirección no existe). */
  forward: number;
  backward: number;
  isMutual: boolean;
  /** La dirección más barata de cortar entre las que existen. */
  cut: { source: string; target: string; edge: CodeEdge; weight: number };
}

const HEAT_FLOOR = 14;
const HEAT_RANGE = 80;

export function parseOrder(value: string | null): MatrixOrder {
  return value === 'weight' ? 'weight' : 'name';
}

export function parseMode(value: string | null): MatrixMode {
  return value === 'pairs' ? 'pairs' : 'grid';
}

function heatOf(weight: number, min: number, max: number): number {
  if (max <= min) return HEAT_FLOOR + HEAT_RANGE / 2;
  return Math.round(HEAT_FLOOR + HEAT_RANGE * (Math.log(weight / min) / Math.log(max / min)));
}

export function buildMatrix(
  units: readonly CodeUnit[], edges: readonly CodeEdge[], cycles: readonly string[][], order: MatrixOrder,
): MatrixModel {
  const names = new Set(units.map((unit) => unit.name));
  const cycleOf = cycleIndex(cycles);
  const inside = edges.filter((edge) => names.has(edge.source) && names.has(edge.target) && edge.source !== edge.target);
  const weights = inside.map(edgeWeight).filter((weight) => weight > 0);
  const min = weights.length ? Math.min(...weights) : 0;
  const max = weights.length ? Math.max(...weights) : 0;

  const cells = new Map<string, MatrixCell>();
  const totals = new Map<string, number>(units.map((unit) => [unit.name, 0]));
  for (const edge of inside) {
    const weight = edgeWeight(edge);
    cells.set(edgeKey(edge.source, edge.target), {
      source: edge.source, target: edge.target, edge, weight,
      isCycle: isCycleEdge(cycleOf, edge.source, edge.target),
      isDeferred: isDeferredOnly(edge),
      heat: weight > 0 ? heatOf(weight, min, max) : 0,
    });
    totals.set(edge.source, (totals.get(edge.source) ?? 0) + weight);
  }
  const byName = (a: CodeUnit, b: CodeUnit): number => a.name.localeCompare(b.name);
  const sorted = [...units].sort(order === 'weight'
    ? (a, b) => (totals.get(b.name) ?? 0) - (totals.get(a.name) ?? 0) || byName(a, b)
    : byName);
  return { units: sorted, cells, totals, min, max };
}

export function cellOf(model: MatrixModel, source: string, target: string): MatrixCell | undefined {
  return model.cells.get(edgeKey(source, target));
}

/** El resumen de un par de módulos (en cualquier dirección), o `null` si no hay dependencia entre ellos. */
export function pairSummary(model: MatrixModel, a: string, b: string): PairSummary | null {
  const forward = cellOf(model, a, b);
  const backward = cellOf(model, b, a);
  const options = [forward, backward].filter((cell): cell is MatrixCell => cell !== undefined);
  const [cheapest] = options.sort((x, y) => x.weight - y.weight);
  if (!cheapest) return null;
  return {
    a, b, forward: forward?.weight ?? 0, backward: backward?.weight ?? 0,
    isMutual: forward !== undefined && backward !== undefined,
    cut: { source: cheapest.source, target: cheapest.target, edge: cheapest.edge, weight: cheapest.weight },
  };
}

/** Los pares que se necesitan entre sí (dependen en las dos direcciones), de más fácil a más difícil de separar. */
export function mutualPairs(model: MatrixModel): PairSummary[] {
  const pairs: PairSummary[] = [];
  for (const cell of model.cells.values()) {
    if (cell.source >= cell.target) continue;
    const pair = pairSummary(model, cell.source, cell.target);
    if (pair?.isMutual) pairs.push(pair);
  }
  return pairs.sort((x, y) => x.cut.weight - y.cut.weight || x.a.localeCompare(y.a) || x.b.localeCompare(y.b));
}
