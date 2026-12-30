/** Lo que las columnas de vecinos calculan sobre las aristas: filtros, totales y señales. Sin pantalla. */
import { HIDDEN_KINDS, type CodeEdge, type HiddenKind } from '@/types/codegraph';
import type { CodeNeighbour } from '@/types/codegraph';

export type OutgoingFilter = 'all' | 'cycle' | 'sql';

export const OUTGOING_FILTERS: readonly OutgoingFilter[] = ['all', 'cycle', 'sql'];

/** Usos por texto de SQL crudo: lo que la etiqueta «SQL» de la señal cuenta. */
export const sqlUses = (edge: CodeEdge): number => edge.hidden?.raw_sql ?? 0;

export function matchesFilter(neighbour: CodeNeighbour, filter: OutgoingFilter): boolean {
  if (filter === 'cycle') return neighbour.isInCycle;
  if (filter === 'sql') return sqlUses(neighbour.edge) > 0;
  return true;
}

export function filterCounts(list: readonly CodeNeighbour[]): Record<OutgoingFilter, number> {
  return {
    all: list.length,
    cycle: list.filter((neighbour) => matchesFilter(neighbour, 'cycle')).length,
    sql: list.filter((neighbour) => matchesFilter(neighbour, 'sql')).length,
  };
}

export const totalImports = (list: readonly CodeNeighbour[]): number => list.reduce((sum, { edge }) => sum + edge.imports, 0);

/** Usos por texto de una arista, en el orden fijo de `HIDDEN_KINDS`; sin ceros. */
export function hiddenSignals(edge: CodeEdge): Array<{ kind: HiddenKind; count: number }> {
  return HIDDEN_KINDS.flatMap((kind) => {
    const count = edge.hidden?.[kind] ?? 0;
    return count > 0 ? [{ kind, count }] : [];
  });
}

export const samplesOf = (edge: CodeEdge): string[] =>
  [...edge.samples, ...edge.relationSamples, ...edge.migrationSamples, ...edge.hiddenSamples];
