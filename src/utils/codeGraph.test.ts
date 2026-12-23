import { describe, expect, it } from 'vitest';
import type { CodeEdgeWire, CodeGraphWire, CodeUnitWire } from '@/types/codegraph';
import {
  cycleExample,
  cycleIndex,
  edgeIndex,
  edgeKey,
  fromWire,
  graphTotals,
  isCycleEdge,
  isDeferredOnly,
  matrixUnits,
  neighboursOf,
} from './codeGraph';

function unit(name: string): CodeUnitWire {
  return { name, label: name.split('.').pop() ?? name, is_app: true, files: 2, lines: 40, test_files: 0,
    models: 1, external: {}, unresolved_relations: 0 };
}

function edge(source: string, target: string, imports = 1, deferred = 0, relations = 0): CodeEdgeWire {
  return { source, target, imports, deferred, relations, samples: [`${source}.py:1`], relation_samples: [] };
}

const WIRE: CodeGraphWire = {
  service: 'apps',
  available: true,
  commit: 'abc',
  received_at: '2026-12-23T10:00:00+00:00',
  complete: true,
  units: ['vales', 'conteo', 'core', 'nomina', 'suelto'].map(unit),
  edges: [
    edge('vales', 'conteo', 3),
    edge('conteo', 'vales', 1, 1),
    edge('vales', 'core', 5),
    edge('nomina', 'core', 0, 0, 2),
  ],
  cycles: [['conteo', 'vales']],
};

describe('grafo de dependencias del código', () => {
  const graph = fromWire(WIRE);

  it('traduce el cable a camelCase', () => {
    expect(graph.isAvailable).toBe(true);
    expect(graph.units[0]?.testFiles).toBe(0);
    expect(graph.edges[0]?.relationSamples).toEqual([]);
  });

  it('trae la documentación de cada módulo y tolera un hub que aún no la manda', () => {
    const documented = fromWire({
      ...WIRE,
      documentation: {
        vales: [{ key: 'vales', name: 'Vales', module_note: 'apps/vales--modulo', endpoint_notes: 24, endpoints: 22,
          matched_by: 'endpoints' }],
      },
    });
    expect(documented.documentation.vales).toEqual([{ key: 'vales', name: 'Vales', moduleNote: 'apps/vales--modulo',
      endpointNotes: 24, endpoints: 22, matchedBy: 'endpoints' }]);
    expect(graph.documentation).toEqual({});
  });

  it('ubica cada módulo en su ciclo y reconoce las aristas que lo cierran', () => {
    const cycles = cycleIndex(graph.cycles);
    expect(cycles.get('vales')).toBe(1);
    expect(isCycleEdge(cycles, 'vales', 'conteo')).toBe(true);
    expect(isCycleEdge(cycles, 'vales', 'core')).toBe(false);
  });

  it('separa de quién depende un módulo y quién depende de él, el más pesado primero', () => {
    const vales = neighboursOf(graph, 'vales');
    expect(vales.outgoing.map((n) => n.unit)).toEqual(['core', 'conteo']);
    expect(vales.incoming.map((n) => [n.unit, n.isInCycle])).toEqual([['conteo', true]]);
    expect(neighboursOf(graph, 'core').incoming.map((n) => n.unit)).toEqual(['vales', 'nomina']);
  });

  it('una arista solo de imports dentro de funciones es diferida', () => {
    const index = edgeIndex(graph.edges);
    const back = index.get(edgeKey('conteo', 'vales'));
    const relations = index.get(edgeKey('nomina', 'core'));
    expect(back && isDeferredOnly(back)).toBe(true);
    expect(relations && isDeferredOnly(relations)).toBe(false);
  });

  it('suma los totales y cuenta los módulos sueltos', () => {
    expect(graphTotals(graph)).toEqual({ units: 5, edges: 4, imports: 9, deferred: 1, relations: 2, isolated: 1 });
  });

  it('la matriz puede ocultar los módulos sin aristas', () => {
    expect(matrixUnits(graph, false)).toHaveLength(5);
    expect(matrixUnits(graph, true).map((u) => u.name)).not.toContain('suelto');
  });

  it('el ejemplo de la guía es la dependencia más barata de cortar del primer ciclo', () => {
    const example = cycleExample(graph);
    expect(example?.members).toEqual(['conteo', 'vales']);
    expect([example?.edge.source, example?.edge.target]).toEqual(['conteo', 'vales']);
  });

  it('a igual peso gana la que solo tiene imports dentro de funciones', () => {
    const tied = fromWire({ ...WIRE, edges: [edge('vales', 'conteo', 2, 0), edge('conteo', 'vales', 2, 2)] });
    expect(cycleExample(tied)?.edge.source).toBe('conteo');
  });

  it('sin ciclos no hay ejemplo', () => {
    expect(cycleExample(fromWire({ ...WIRE, cycles: [] }))).toBeNull();
  });
});
