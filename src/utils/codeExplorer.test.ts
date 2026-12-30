import { describe, expect, it } from 'vitest';
import type { CodeEdgeWire, CodeGraphWire, CodeUnitWire } from '@/types/codegraph';
import { codeTotals, edgeParam, fromWire, modulesInCycles, parseEdgeParam } from './codeGraph';

function unit(name: string, extra: Partial<CodeUnitWire> = {}): CodeUnitWire {
  return { name, label: name, is_app: true, files: 1, lines: 10, test_files: 0, models: 0, external: {},
    unresolved_relations: 0, ...extra };
}

function edge(source: string, target: string, extra: Partial<CodeEdgeWire> = {}): CodeEdgeWire {
  return { source, target, imports: 2, deferred: 0, relations: 0, samples: [], relation_samples: [], ...extra };
}

function graph(units: CodeUnitWire[], cycles: string[][] = []): CodeGraphWire {
  return { service: 's', available: true, commit: 'abc', received_at: null, complete: true, units,
    edges: [edge('a', 'b', { import_files: 2 })], cycles };
}

describe('grafo v5: lo que cuenta cada módulo', () => {
  it('lee clases, funciones, métodos, endpoints y archivos con import', () => {
    const wire = graph([unit('a', { classes: 3, functions: 4, methods: 5, endpoints: 6 }), unit('b')]);
    const parsed = fromWire(wire);
    expect(parsed.units[0]).toMatchObject({ classes: 3, functions: 4, methods: 5, endpoints: 6 });
    expect(parsed.edges[0]?.importFiles).toBe(2);
  });

  it('un grafo anterior a la v5 dice «no se sabe» (null), no cero', () => {
    const parsed = fromWire(graph([unit('a'), unit('b')]));
    expect(parsed.units[0]).toMatchObject({ classes: null, functions: null, methods: null, endpoints: null });
    expect(codeTotals(parsed)).toBeNull();
  });

  it('suma el código de todos los módulos y, si a uno le falta el dato, no inventa el total', () => {
    const full = (name: string): CodeUnitWire => unit(name, { classes: 1, functions: 2, methods: 3, endpoints: 4 });
    expect(codeTotals(fromWire(graph([full('a'), full('b')])))).toEqual({ classes: 2, functions: 4, methods: 6, endpoints: 8 });
    expect(codeTotals(fromWire(graph([full('a'), unit('b')])))).toBeNull();
  });

  it('cuenta los módulos que están en algún ciclo, cada uno una vez', () => {
    const parsed = fromWire(graph([unit('a'), unit('b'), unit('c')], [['a', 'b'], ['b', 'c']]));
    expect(modulesInCycles(parsed)).toBe(3);
    expect(modulesInCycles(fromWire(graph([unit('a')])))).toBe(0);
  });
});

describe('edge= de la URL', () => {
  it('va y viene entre origen y destino', () => {
    expect(parseEdgeParam(edgeParam('apis.knowledge', 'apis.catalog'))).toEqual(['apis.knowledge', 'apis.catalog']);
  });

  it('lo que no tenga la forma A~B, o apunte un módulo a sí mismo, se ignora', () => {
    for (const bad of [null, '', 'solo', '~b', 'a~', 'a~a']) expect(parseEdgeParam(bad)).toBeNull();
  });
});
