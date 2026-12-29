import { describe, expect, it } from 'vitest';
import type { CodeEdge, CodeUnit } from '@/types/codegraph';
import { layoutDiagram, NODE_HEIGHT, nodeWidth, relatedTo, strokeWidthFor } from './codeGraphLayout';

function unit(name: string): CodeUnit {
  return { name, label: name.split('.').pop() ?? name, isApp: true, files: 2, lines: 40, testFiles: 0,
    models: 1, external: {}, unresolvedRelations: 0, role: null, roleReason: null, unresolvedHidden: null,
    unresolvedSamples: [], app: name, kind: 'app', subpackages: [], testImports: null, env: null, databases: null,
    roleDetected: null, roleOverride: null };
}

function edge(source: string, target: string, imports = 1, deferred = 0, relations = 0): CodeEdge {
  return { source, target, imports, deferred, relations, migrations: null, hidden: null, samples: [],
    relationSamples: [], migrationSamples: [], hiddenSamples: [], samplesOmitted: null };
}

// vales ↔ conteo es un ciclo; vales y nomina usan core; api usa a vales; suelto no toca a nadie.
const UNITS = ['api', 'vales', 'conteo', 'core', 'nomina', 'suelto'].map(unit);
const EDGES = [
  edge('vales', 'conteo', 3),
  edge('conteo', 'vales', 1, 1),
  edge('vales', 'core', 5),
  edge('nomina', 'core', 0, 0, 2),
  edge('api', 'vales', 2),
];
const CYCLES = [['conteo', 'vales']];

describe('disposición del diagrama de dependencias', () => {
  const layout = layoutDiagram(UNITS, EDGES, CYCLES);
  const node = (name: string) => {
    const found = layout.nodes.find((item) => item.name === name);
    if (!found) throw new Error(`sin nodo ${name}`);
    return found;
  };

  it('pone a la derecha lo que no depende de nadie y cada flecha entre columnas apunta a la derecha', () => {
    expect(node('core').column).toBeGreaterThan(node('vales').column);
    expect(node('vales').column).toBeGreaterThan(node('api').column);
    for (const item of layout.edges.filter((line) => line.kind !== 'cycle')) {
      expect(node(item.target).column).toBeGreaterThan(node(item.source).column);
    }
  });

  it('los miembros de un ciclo comparten columna y recuadro', () => {
    expect(node('vales').column).toBe(node('conteo').column);
    expect(node('vales').cycle).toBe(1);
    expect(layout.groups).toHaveLength(1);
    const [group] = layout.groups;
    for (const name of ['vales', 'conteo']) {
      expect(node(name).y).toBeGreaterThanOrEqual(group?.y ?? Infinity);
      expect(node(name).y + NODE_HEIGHT).toBeLessThanOrEqual((group?.y ?? 0) + (group?.height ?? 0));
    }
  });

  it('clasifica las flechas: ciclo, solo imports en funciones o normal', () => {
    const kindOf = (source: string, target: string) =>
      layout.edges.find((item) => item.source === source && item.target === target)?.kind;
    expect(kindOf('vales', 'conteo')).toBe('cycle');
    expect(kindOf('conteo', 'vales')).toBe('cycle');
    expect(kindOf('vales', 'core')).toBe('edge');
    expect(kindOf('nomina', 'core')).toBe('edge');
  });

  it('ningún módulo se encima con otro de su columna y todo cabe en el lienzo', () => {
    const byColumn = new Map<number, number[]>();
    layout.nodes.forEach((item) => byColumn.set(item.column, [...(byColumn.get(item.column) ?? []), item.y]));
    for (const ys of byColumn.values()) {
      const sorted = [...ys].sort((a, b) => a - b);
      sorted.slice(1).forEach((y, index) => expect(y - (sorted[index] ?? 0)).toBeGreaterThanOrEqual(NODE_HEIGHT));
    }
    for (const item of layout.nodes) {
      expect(item.x + item.width).toBeLessThanOrEqual(layout.width);
      expect(item.y + NODE_HEIGHT).toBeLessThanOrEqual(layout.height);
    }
  });

  it('una flecha que salta columnas cruza las intermedias por un carril, sin pisar módulos', () => {
    const long = layoutDiagram(UNITS, [...EDGES, edge('api', 'core', 1)], CYCLES);
    const find = (name: string) => long.nodes.find((item) => item.name === name);
    const line = long.edges.find((item) => item.source === 'api' && item.target === 'core');
    expect((find('core')?.column ?? 0) - (find('api')?.column ?? 0)).toBe(2);
    const lane = /L([\d.]+),([\d.]+)/.exec(line?.path ?? '');
    expect(lane).not.toBeNull();
    const laneY = Number(lane?.[2]);
    const middle = long.nodes.filter((item) => item.column === (find('api')?.column ?? 0) + 1);
    for (const item of middle) {
      expect(laneY < item.y || laneY > item.y + NODE_HEIGHT).toBe(true);
    }
  });

  it('solo dibuja las flechas entre módulos que se muestran', () => {
    const shown = UNITS.filter((item) => item.name !== 'api');
    const partial = layoutDiagram(shown, EDGES, CYCLES);
    expect(partial.nodes.map((item) => item.name)).not.toContain('api');
    expect(partial.edges.some((item) => item.source === 'api')).toBe(false);
  });

  it('resalta los vecinos de un módulo en ambos sentidos', () => {
    expect([...relatedTo(layout, 'vales')].sort()).toEqual(['api', 'conteo', 'core', 'vales']);
    expect([...relatedTo(layout, 'suelto')]).toEqual(['suelto']);
  });

  it('el ancho crece con la etiqueta y el trazo con el peso, con tope', () => {
    expect(nodeWidth('cycle_counting')).toBeGreaterThan(nodeWidth('core'));
    expect(strokeWidthFor(edge('a', 'b', 1))).toBe(1);
    expect(strokeWidthFor(edge('a', 'b', 200))).toBe(4);
  });

  it('sin módulos devuelve un lienzo vacío sin romperse', () => {
    const empty = layoutDiagram([], [], []);
    expect(empty.nodes).toEqual([]);
    expect(empty.width).toBeGreaterThan(0);
  });
});
