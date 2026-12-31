import { describe, expect, it } from 'vitest';
import type { CodeEdge, CodeUnit } from '@/types/codegraph';
import { buildMatrix, cellOf, mutualPairs, pairSummary, parseMode, parseOrder } from './matrixModel';

function unit(name: string): CodeUnit {
  return { name } as CodeUnit;
}

function edge(source: string, target: string, over: Partial<CodeEdge> = {}): CodeEdge {
  return { source, target, imports: 1, deferred: 0, relations: 0, migrations: null, hidden: null, ...over } as CodeEdge;
}

const units = ['b', 'a', 'c'].map(unit);
const edges = [edge('a', 'b', { imports: 4 }), edge('b', 'a', { imports: 2 }), edge('c', 'a', { imports: 0, relations: 2 })];

describe('matriz de dependencias', () => {
  it('ordena por nombre o por peso de la fila', () => {
    expect(buildMatrix(units, edges, [], 'name').units.map((u) => u.name)).toEqual(['a', 'b', 'c']);
    // pesos de fila: c = 10 (2 FK), a = 4, b = 2
    expect(buildMatrix(units, edges, [], 'weight').units.map((u) => u.name)).toEqual(['c', 'a', 'b']);
  });

  it('suma la fila y marca el ciclo y la intensidad', () => {
    const model = buildMatrix(units, edges, [['a', 'b']], 'name');
    expect(model.totals.get('c')).toBe(10);
    expect(cellOf(model, 'a', 'b')?.isCycle).toBe(true);
    expect(cellOf(model, 'c', 'a')?.isCycle).toBe(false);
    expect(model.min).toBe(2);
    expect(model.max).toBe(10);
    expect(cellOf(model, 'c', 'a')?.heat).toBeGreaterThan(cellOf(model, 'b', 'a')?.heat ?? 0);
  });

  it('descarta aristas de módulos que no se muestran', () => {
    const model = buildMatrix([unit('a'), unit('b')], edges, [], 'name');
    expect(model.cells.size).toBe(2);
  });

  it('resume un par y lista los que se necesitan entre sí', () => {
    const model = buildMatrix(units, edges, [], 'name');
    const mutual = pairSummary(model, 'a', 'b');
    expect(mutual).toMatchObject({ forward: 4, backward: 2, isMutual: true });
    expect(mutual?.cut).toMatchObject({ source: 'b', target: 'a', weight: 2 });
    expect(pairSummary(model, 'c', 'a')).toMatchObject({ isMutual: false, forward: 10, backward: 0 });
    expect(pairSummary(model, 'b', 'c')).toBeNull();
    expect(mutualPairs(model).map((pair) => `${pair.a}-${pair.b}`)).toEqual(['a-b']);
  });

  it('lee orden y vista de la URL con valores por omisión', () => {
    expect(parseOrder('weight')).toBe('weight');
    expect(parseOrder('x')).toBe('name');
    expect(parseMode('pairs')).toBe('pairs');
    expect(parseMode(null)).toBe('grid');
  });
});
