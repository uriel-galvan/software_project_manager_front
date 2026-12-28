/** Cálculos puros sobre las llamadas del código de un frontend: lo que la pestaña agrupa y ordena. */
import type { FrontCall, FrontConsumedEndpoint, FrontMatrixCell } from '@/types/frontcalls';

export interface BackendModuleUsage {
  backend: string;
  /** Módulo del código del backend; vacío si el backend no publicó su código (o la vista no cae en ninguno). */
  backendUnit: string;
  calls: number;
  endpoints: number;
  frontUnits: ReadonlyArray<{ unit: string; calls: number }>;
}

/**
 * Por módulo del backend, qué módulos del front lo usan. Primero los que usan más módulos del front:
 * son los cortes difíciles al separar (un módulo del backend que sirve a varios fronts no se va con uno solo).
 */
export function backendModuleUsage(matrix: readonly FrontMatrixCell[]): BackendModuleUsage[] {
  const grouped = new Map<string, { backend: string; backendUnit: string; calls: number; endpoints: number; units: Map<string, number> }>();
  for (const cell of matrix) {
    const key = `${cell.backend}\u0000${cell.backend_unit}`;
    const row = grouped.get(key) ?? { backend: cell.backend, backendUnit: cell.backend_unit, calls: 0, endpoints: 0, units: new Map() };
    row.calls += cell.calls;
    row.endpoints += cell.endpoints;
    row.units.set(cell.front_unit, (row.units.get(cell.front_unit) ?? 0) + cell.calls);
    grouped.set(key, row);
  }
  return [...grouped.values()]
    .map((row) => ({
      backend: row.backend,
      backendUnit: row.backendUnit,
      calls: row.calls,
      endpoints: row.endpoints,
      frontUnits: [...row.units.entries()]
        .map(([unit, calls]) => ({ unit, calls }))
        .sort((a, b) => b.calls - a.calls || a.unit.localeCompare(b.unit)),
    }))
    .sort((a, b) => b.frontUnits.length - a.frontUnits.length || b.calls - a.calls
      || `${a.backend}${a.backendUnit}`.localeCompare(`${b.backend}${b.backendUnit}`));
}

/** `src/app/Apps/Vales` → `Apps/Vales`: el módulo sin la raíz del código, que se repite en todos. */
export function shortUnit(unit: string, roots: readonly string[]): string {
  const root = [...roots].sort((a, b) => b.length - a.length).find((r) => unit.startsWith(`${r}/`));
  return root ? unit.slice(root.length + 1) : unit;
}

export type CallFilter = 'all' | 'matched' | 'unmatched' | 'unresolved' | 'not_in_catalog';

export function filterCalls(calls: readonly FrontCall[], unit: string | null, filter: CallFilter): FrontCall[] {
  return calls.filter((call) => {
    if (unit !== null && call.unit !== unit) return false;
    switch (filter) {
      case 'matched': return call.target !== null;
      case 'unmatched': return call.target === null && call.url !== '';
      case 'unresolved': return call.url === '';
      case 'not_in_catalog': return call.target !== null && !call.target.in_catalog;
      default: return true;
    }
  });
}

export function percent(part: number, total: number): number {
  return total === 0 ? 0 : Math.round((part / total) * 100);
}

export interface ConsumedGroup {
  unit: string;
  endpoints: FrontConsumedEndpoint[];
  fronts: string[];
}

/** Los endpoints de un backend que usan los fronts, por módulo de su código (los más usados primero). */
export function groupByBackendUnit(endpoints: readonly FrontConsumedEndpoint[]): ConsumedGroup[] {
  const groups = new Map<string, FrontConsumedEndpoint[]>();
  for (const endpoint of endpoints) {
    groups.set(endpoint.backend_unit, [...(groups.get(endpoint.backend_unit) ?? []), endpoint]);
  }
  return [...groups.entries()]
    .map(([unit, items]) => ({
      unit,
      endpoints: items,
      fronts: [...new Set(items.flatMap((item) => item.fronts.map((front) => front.service)))].sort(),
    }))
    .sort((a, b) => b.endpoints.length - a.endpoints.length || a.unit.localeCompare(b.unit));
}
