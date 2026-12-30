import { describe, expect, it } from 'vitest';
import type { EdgeDetail } from '@/types/codeEdgeDetail';
import { miniGraph, shortName } from './EdgeMiniFlow';

function detail(back: EdgeDetail['back']): EdgeDetail {
  return { source: 'apis.a', target: 'apis.b', imports: 5, back } as unknown as EdgeDetail;
}

describe('el diagrama de una dependencia', () => {
  it('sin camino de vuelta solo están A y B, y la flecha no es de ciclo', () => {
    const graph = miniGraph(detail({ exists: false, path: [], hops: [], direct: null }));
    expect(graph.nodes).toEqual(['apis.a', 'apis.b']);
    expect(graph.edges).toEqual([{ source: 'apis.a', target: 'apis.b', imports: 5, isCycle: false }]);
  });

  it('con camino de vuelta suma los módulos intermedios sin repetir y marca todo como ciclo', () => {
    const graph = miniGraph(detail({
      exists: true, path: ['apis.b', 'apis.c', 'apis.a'], direct: null,
      hops: [{ source: 'apis.b', target: 'apis.c', imports: 1 }, { source: 'apis.c', target: 'apis.a', imports: 2 }],
    }));
    expect(graph.nodes).toEqual(['apis.a', 'apis.b', 'apis.c']);
    expect(graph.edges.every((edge) => edge.isCycle)).toBe(true);
    expect(graph.edges).toHaveLength(3);
  });

  it('el nombre corto es el último tramo', () => {
    expect(shortName('apis.knowledge.services')).toBe('services');
    expect(shortName('core')).toBe('core');
  });
});
