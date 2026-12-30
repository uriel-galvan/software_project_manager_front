import { describe, expect, it } from 'vitest';
import type { CodeEdge } from '@/types/codegraph';
import type { CodeNeighbour } from '@/types/codegraph';
import { filterCounts, hiddenSignals, matchesFilter, samplesOf, totalImports } from './neighbourModel';

const edge = (over: Partial<CodeEdge> = {}): CodeEdge => ({
  source: 'a', target: 'b', imports: 1, deferred: 0, relations: 0, migrations: null, hidden: null, samples: [],
  relationSamples: [], migrationSamples: [], hiddenSamples: [], samplesOmitted: null, importFiles: null, symbols: null, ...over,
});
const neighbour = (unit: string, over: Partial<CodeEdge>, isInCycle = false): CodeNeighbour => ({ unit, edge: edge(over), isInCycle });

describe('vecinos de un módulo', () => {
  const list = [
    neighbour('apis.bi', { imports: 100 }, true),
    neighbour('apis.Indicators.object', { imports: 4, hidden: { raw_sql: 3 } }),
    neighbour('calidad', { imports: 7 }, true),
  ];

  it('cuenta cada filtro y suma los imports', () => {
    expect(filterCounts(list)).toEqual({ all: 3, cycle: 2, sql: 1 });
    expect(totalImports(list)).toBe(111);
  });

  it('«Con SQL» solo toma el SQL crudo y «En ciclo» lo que está en un ciclo', () => {
    expect(list.filter((item) => matchesFilter(item, 'sql')).map((item) => item.unit)).toEqual(['apis.Indicators.object']);
    expect(list.filter((item) => matchesFilter(item, 'cycle')).map((item) => item.unit)).toEqual(['apis.bi', 'calidad']);
  });

  it('los usos por texto salen sin ceros y en orden fijo', () => {
    expect(hiddenSignals(edge({ hidden: { urls: 14, celery: 0, raw_sql: 2 } }))).toEqual([
      { kind: 'raw_sql', count: 2 }, { kind: 'urls', count: 14 }]);
    expect(hiddenSignals(edge())).toEqual([]);
  });

  it('junta todos los archivo:línea de una arista', () => {
    expect(samplesOf(edge({ samples: ['a.py:1'], relationSamples: ['b.py:2'], hiddenSamples: ['c.py:3'] }))).toEqual(['a.py:1', 'b.py:2', 'c.py:3']);
  });
});
