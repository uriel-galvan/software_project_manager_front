import { describe, expect, it } from 'vitest';
import type { ModuleEdge, Signal } from '@/types/datamodel';
import { buildModuleMap } from './datamodelMap';

const mod = (key: string): { key: string; name: string } => ({ key, name: key });
const edge = (s: string, t: string, kind: Signal, count: number): ModuleEdge =>
  ({ source: mod(s), target: mod(t), kind, count }) as ModuleEdge;

describe('buildModuleMap', () => {
  const edges = [edge('a', 'b', 'datos', 5), edge('a', 'b', 'uso', 55), edge('b', 'c', 'servicios', 2), edge('a', 'a', 'uso', 9)];
  it('junta las señales de un mismo par sin sumarlas y descarta los lazos a sí mismo', () => {
    const { nodes, links } = buildModuleMap(edges, new Set<Signal>(['datos', 'uso', 'servicios']));
    expect(nodes.map((n) => n.id)).toEqual(['a', 'b', 'c']);
    expect(links.find((l) => l.id === 'a>b')?.counts).toEqual({ datos: 5, uso: 55 });
  });
  it('una señal apagada quita sus vínculos y los nodos que se quedan sin ninguno', () => {
    const { nodes, links } = buildModuleMap(edges, new Set<Signal>(['servicios']));
    expect(links.map((l) => l.id)).toEqual(['b>c']);
    expect(nodes.map((n) => n.id)).toEqual(['b', 'c']);
  });
});
