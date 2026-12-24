import { describe, expect, it } from 'vitest';
import { layoutGraph } from './graphLayout';
import type { GraphVizNode } from '@/types/ui';

function node(key: string, depth: number, calls = 5): GraphVizNode {
  return {
    key, service: depth < 0 ? 'global' : 'apps', method: 'GET', path: `/${key}/`, calls, depth,
    endpointId: null, kind: 'endpoint', stale: false, isRoot: depth === 0, lastSeen: null,
  };
}

describe('layoutGraph', () => {
  it('pone a los consumidores a la izquierda de la raíz y a lo que llama a la derecha', () => {
    const layout = layoutGraph({
      nodes: [node('root', 0), node('consumidor', 1), node('destino', -1), node('destino2', -2)],
      edges: [
        { from: 'consumidor', to: 'root', calls: 5, stale: false },
        { from: 'root', to: 'destino', calls: 5, stale: false },
        { from: 'destino', to: 'destino2', calls: 5, stale: false },
      ],
      depth: 2, minVolume: 0, compact: String,
    });
    const x = (key: string): number => layout.nodes.find((item) => item.key === key)?.x ?? Number.NaN;
    expect(x('consumidor')).toBeLessThan(x('root'));
    expect(x('root')).toBeLessThan(x('destino'));
    expect(x('destino')).toBeLessThan(x('destino2'));
    expect(layout.edges).toHaveLength(3);
  });

  it('la profundidad elegida recorta en las dos direcciones', () => {
    const layout = layoutGraph({
      nodes: [node('root', 0), node('consumidor2', 2), node('destino', -1), node('destino2', -2)],
      edges: [{ from: 'root', to: 'destino', calls: 5, stale: false }],
      depth: 1, minVolume: 0, compact: String,
    });
    expect(layout.nodes.map((item) => item.key).sort()).toEqual(['destino', 'root']);
  });
});
