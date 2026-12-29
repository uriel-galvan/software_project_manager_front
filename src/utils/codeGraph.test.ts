import { describe, expect, it } from 'vitest';
import type { CodeEdgeWire, CodeGraphWire, CodeUnitWire } from '@/types/codegraph';
import {
  countTotal,
  cycleExample,
  cycleIndex,
  domainOnly,
  edgeIndex,
  edgeKey,
  edgeWeight,
  fromWire,
  graphTotals,
  hasRoles,
  isCycleEdge,
  MAX_SHOWN_SAMPLES,
  samplesNotShown,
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
    // 2 FK (peso 10) pesan más que 5 imports (peso 5).
    expect(neighboursOf(graph, 'core').incoming.map((n) => n.unit)).toEqual(['nomina', 'vales']);
  });

  it('una arista solo de imports dentro de funciones es diferida', () => {
    const index = edgeIndex(graph.edges);
    const back = index.get(edgeKey('conteo', 'vales'));
    const relations = index.get(edgeKey('nomina', 'core'));
    expect(back && isDeferredOnly(back)).toBe(true);
    expect(relations && isDeferredOnly(relations)).toBe(false);
  });

  it('suma los totales y cuenta los módulos sueltos', () => {
    expect(graphTotals(graph)).toEqual({ units: 5, edges: 4, imports: 9, deferred: 1, relations: 2, isolated: 1,
      migrations: null, hidden: null, unresolvedHidden: null });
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

describe('grafo v2: papeles, migraciones y usos por texto', () => {
  const role = (name: string, value: 'domain' | 'infra' | 'tooling'): CodeUnitWire => ({
    ...unit(name), role: value, role_reason: value === 'infra' ? 'settings' : 'default',
    unresolved_hidden: name === 'vales' ? { raw_sql: 2 } : {}, unresolved_samples: [],
  });
  const V2: CodeGraphWire = {
    ...WIRE,
    version: 2,
    units: [role('vales', 'domain'), role('conteo', 'domain'), role('core', 'infra'), role('docs', 'tooling')],
    edges: [
      { ...edge('vales', 'conteo', 3), migrations: 1, hidden: { raw_sql: 2, celery: 1 } },
      { ...edge('conteo', 'vales', 1, 1), migrations: 0, hidden: {} },
      { ...edge('vales', 'core', 5), migrations: 0, hidden: {} },
      { ...edge('core', 'vales', 1), migrations: 0, hidden: {} },
      { ...edge('docs', 'vales', 1), migrations: 0, hidden: {} },
    ],
    cycles: [['conteo', 'core', 'vales']],
    domain_cycles: [['conteo', 'vales']],
  };

  it('traduce lo nuevo y un grafo v1 queda en null, no en cero', () => {
    const graph = fromWire(V2);
    expect(graph.version).toBe(2);
    expect(graph.units[2]).toMatchObject({ role: 'infra', roleReason: 'settings' });
    expect(graph.edges[0]).toMatchObject({ migrations: 1, hidden: { raw_sql: 2, celery: 1 } });
    const old = fromWire(WIRE);
    expect(old.units[0]).toMatchObject({ role: null, unresolvedHidden: null, unresolvedSamples: [] });
    expect(old.edges[0]).toMatchObject({ migrations: null, hidden: null, migrationSamples: [] });
    expect(old.domainCycles).toBeNull();
    expect(hasRoles(old)).toBe(false);
  });

  it('el peso es el mismo del hub: diferidos a la mitad, FK ×5, migraciones ×3, usos por texto ×1', () => {
    const graph = fromWire(V2);
    expect(edgeWeight(graph.edges[0])).toBe(3 + 3 * 1 + 3);
    expect(edgeWeight(graph.edges[1])).toBe(0.5);
    expect(edgeWeight({ ...graph.edges[0], relations: 1 })).toBe(3 + 5 + 3 + 3);
    expect(countTotal(null)).toBe(0);
  });

  it('solo negocio deja fuera infraestructura y herramientas, con sus ciclos de negocio', () => {
    const graph = fromWire(V2);
    expect(hasRoles(graph)).toBe(true);
    const domain = domainOnly(graph);
    expect(domain.units.map((u) => u.name)).toEqual(['vales', 'conteo']);
    expect(domain.edges.map((e) => edgeKey(e.source, e.target))).toEqual([edgeKey('vales', 'conteo'), edgeKey('conteo', 'vales')]);
    expect(domain.cycles).toEqual([['conteo', 'vales']]);
  });

  it('los totales nuevos solo salen si el grafo los calculaba', () => {
    expect(graphTotals(fromWire(V2))).toMatchObject({ migrations: 1, hidden: 3, unresolvedHidden: 2 });
    expect(graphTotals(fromWire(WIRE))).toMatchObject({ migrations: null, hidden: null, unresolvedHidden: null });
  });

  it('una lista de archivo:línea muestra 20 y cuenta el resto, también lo que docpipe no guardó', () => {
    expect(samplesNotShown(5, null)).toBe(0);
    expect(samplesNotShown(MAX_SHOWN_SAMPLES + 7, 0)).toBe(7);
    expect(samplesNotShown(MAX_SHOWN_SAMPLES + 7, 4)).toBe(11);
    expect(samplesNotShown(3, 2)).toBe(2);
  });
});

describe('grafo v4: subpaquetes', () => {
  it('trae la app, el tipo y los subpaquetes de cada unidad, y a qué nivel se sirvió', () => {
    const units = WIRE.units.map((unit) => unit.name === 'vales'
      ? { ...unit, app: 'vales', kind: 'app' as const, subpackages: ['vales.reportes'] } : unit);
    const graph = fromWire({ ...WIRE, units, level: 'app', has_subpackages: true });
    expect(graph.level).toBe('app');
    expect(graph.hasSubpackages).toBe(true);
    expect(graph.units.find((unit) => unit.name === 'vales')?.subpackages).toEqual(['vales.reportes']);
  });

  it('un hub anterior a la fase C sirve por app y cada unidad es su propia app', () => {
    const graph = fromWire(WIRE);
    expect(graph.level).toBe('app');
    expect(graph.hasSubpackages).toBe(false);
    const [first] = graph.units;
    expect(first?.app).toBe(first?.name);
    expect(first?.kind).toBe(first?.isApp ? 'app' : 'package');
    expect(first?.subpackages).toEqual([]);
  });
});

describe('papel corregido y mapa de datos de otro commit', () => {
  it('trae lo que decidió el analizador junto a la corrección', () => {
    const units = WIRE.units.map((unit) => unit.name === 'vales'
      ? { ...unit, role: 'infra' as const, role_detected: 'domain' as const,
        role_override: { unit: 'vales', role: 'infra' as const, reason: 'utilidades', by: 'ana', at: '2026-12-29' } }
      : unit);
    const graph = fromWire({ ...WIRE, units, snapshots_differ: { code_graph: 'c4', data_model: 'c3' } });
    const vales = graph.units.find((unit) => unit.name === 'vales');
    expect(vales?.roleDetected).toBe('domain');
    expect(vales?.roleOverride?.by).toBe('ana');
    expect(graph.snapshotsDiffer).toEqual({ codeGraph: 'c4', dataModel: 'c3' });
  });

  it('sin corrección ni diferencia, nulos', () => {
    const graph = fromWire(WIRE);
    expect(graph.units[0]?.roleOverride).toBeNull();
    expect(graph.snapshotsDiffer).toBeNull();
  });
});
