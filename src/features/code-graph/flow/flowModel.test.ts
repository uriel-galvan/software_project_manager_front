import { describe, expect, it } from 'vitest';
import type { CodeEdge, CodeGraph, CodeUnit } from '@/types/codegraph';
import {
  BIG_GRAPH, buildFlowModel, defaultThreshold, nodeWidth, parseThreshold, relatedNodes, strokeWidthFor,
  type FlowModelOptions,
} from './flowModel';

function unit(name: string): CodeUnit {
  return {
    name, label: name, isApp: true, files: 1, lines: 1, testFiles: 0, models: 0, external: {}, unresolvedRelations: 0,
    role: null, roleReason: null, unresolvedHidden: null, unresolvedSamples: [], app: name, kind: 'app', subpackages: [],
    testImports: null, env: null, databases: null, classes: null, functions: null, methods: null, endpoints: null,
    roleDetected: null, roleOverride: null,
  } as unknown as CodeUnit;
}

function edge(source: string, target: string, imports: number): CodeEdge {
  return {
    source, target, imports, deferred: 0, relations: 0, samples: [], relationSamples: [], migrations: null, hidden: null,
    migrationSamples: [], hiddenSamples: [], samplesOmitted: null, symbols: null, importFiles: null,
  } as unknown as CodeEdge;
}

const GRAPH = {
  service: 's', isAvailable: true, commit: 'c', receivedAt: null, isComplete: true,
  units: ['a', 'b', 'c', 'd', 'solo'].map(unit),
  edges: [edge('a', 'b', 8), edge('b', 'a', 1), edge('a', 'c', 2), edge('c', 'd', 20)],
  cycles: [['a', 'b']], domainCycles: null, level: 'app', hasSubpackages: false, snapshotsDiffer: null, documentation: {},
} as unknown as CodeGraph;

const BASE: FlowModelOptions = { minImports: 0, isOnlyConnected: true, query: '', focusUnit: null, documented: new Set() };

describe('qué se dibuja en el mapa de módulos', () => {
  it('sin filtros, todos los módulos con alguna flecha', () => {
    const model = buildFlowModel(GRAPH, BASE);
    expect(model.nodes.map((node) => node.id)).toEqual(['a', 'b', 'c', 'd']);
    expect(model.edges).toHaveLength(4);
    expect(model.hiddenEdges).toBe(0);
  });

  it('con «todos» también salen los módulos sin dependencias', () => {
    expect(buildFlowModel(GRAPH, { ...BASE, isOnlyConnected: false }).nodes.map((node) => node.id)).toContain('solo');
  });

  it('el umbral quita las flechas con pocas importaciones, pero las de un ciclo nunca se ocultan', () => {
    const model = buildFlowModel(GRAPH, { ...BASE, minImports: 5 });
    const kept = model.edges.map((e) => e.id);
    expect(kept).toContain('a→b');
    expect(kept).toContain('b→a');
    expect(kept).toContain('c→d');
    expect(kept).not.toContain('a→c');
    expect(model.hiddenEdges).toBe(1);
  });

  it('los módulos que se quedan sin flecha por el umbral desaparecen', () => {
    // Con 25 caen a→c y c→d: c y d se quedan sin flecha; a y b siguen por estar en un ciclo.
    const model = buildFlowModel(GRAPH, { ...BASE, minImports: 25 });
    expect(model.nodes.map((node) => node.id)).toEqual(['a', 'b']);
  });

  it('«solo este módulo y sus vecinos»', () => {
    const model = buildFlowModel(GRAPH, { ...BASE, focusUnit: 'c' });
    expect(model.nodes.map((node) => node.id)).toEqual(['a', 'c', 'd']);
    expect(model.edges.map((e) => e.id)).toEqual(['a→c', 'c→d']);
  });

  it('la búsqueda marca coincidencias y las cuenta, sin quitar nodos', () => {
    const model = buildFlowModel(GRAPH, { ...BASE, query: ' B ' });
    expect(model.matches).toBe(1);
    expect(model.nodes.filter((node) => node.isMatch).map((node) => node.id)).toEqual(['b']);
    expect(model.nodes).toHaveLength(4);
  });

  it('marca el ciclo de cada módulo y de cada flecha, y los documentados', () => {
    const model = buildFlowModel(GRAPH, { ...BASE, documented: new Set(['d']) });
    expect(model.nodes.find((node) => node.id === 'a')?.cycle).toBe(1);
    expect(model.nodes.find((node) => node.id === 'c')?.cycle).toBeNull();
    expect(model.nodes.find((node) => node.id === 'd')?.isDocumented).toBe(true);
    expect(model.edges.find((e) => e.id === 'a→b')?.isCycle).toBe(true);
    expect(model.edges.find((e) => e.id === 'c→d')?.isCycle).toBe(false);
  });

  it('un servicio con muchos módulos se marca como grande', () => {
    expect(buildFlowModel(GRAPH, BASE).isBig).toBe(false);
    const many = { ...GRAPH, units: Array.from({ length: BIG_GRAPH }, (_, index) => unit(`m${index}`)) } as CodeGraph;
    expect(buildFlowModel(many, BASE).isBig).toBe(true);
  });

  it('un nombre largo ensancha el nodo y la flecha gruesa crece con el peso, con tope', () => {
    expect(nodeWidth('x')).toBe(84);
    expect(nodeWidth('master_data_governance')).toBeGreaterThan(nodeWidth('master'));
    expect(strokeWidthFor(edge('a', 'b', 1))).toBe(1);
    expect(strokeWidthFor(edge('a', 'b', 100000))).toBe(4);
  });
});

describe('umbral y vecinos', () => {
  it('con muchos módulos el mapa arranca sin las dependencias de 1 a 4 importaciones', () => {
    expect(defaultThreshold(BIG_GRAPH - 1)).toBe(0);
    expect(defaultThreshold(BIG_GRAPH)).toBe(5);
  });

  it('sin valor en la URL manda el de omisión; con uno del selector, ese; con uno raro, el de omisión', () => {
    expect(parseThreshold(null, 46)).toBe(5);
    expect(parseThreshold('0', 46)).toBe(0);
    expect(parseThreshold('10', 3)).toBe(10);
    expect(parseThreshold('7', 3)).toBe(0);
    expect(parseThreshold('abc', 46)).toBe(5);
  });

  it('los vecinos de un módulo, en cualquier sentido, él incluido', () => {
    const edges = buildFlowModel(GRAPH, BASE).edges;
    expect([...relatedNodes(edges, 'c')].sort()).toEqual(['a', 'c', 'd']);
    expect([...relatedNodes(edges, 'zzz')]).toEqual(['zzz']);
  });
});
