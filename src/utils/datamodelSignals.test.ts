import { describe, expect, it } from 'vitest';
import type { GraphRelation, ModuleEdge, ModuleMeaning } from '@/types/datamodel';
import { extractMermaid, withoutMermaid } from './datamodelDiagram';
import {
  SIGNALS,
  countByBucket,
  describeNode,
  edgesBySignal,
  relationBucket,
  sortRelations,
  unresolvedDeclared,
} from './datamodelSignals';

const sales = { key: 'ventas', name: 'Ventas' };
const billing = { key: 'cobros', name: 'Cobros' };

function edge(kind: ModuleEdge['kind'], source: ModuleEdge['source'], target: ModuleEdge['target'], count: number): ModuleEdge {
  return { kind, source, target, count };
}

describe('aristas por señal', () => {
  const edges: ModuleEdge[] = [
    edge('datos', sales, billing, 2),
    edge('uso', sales, billing, 7),
    edge('servicios', sales, { service: 'facturacion' }, 1),
    edge('datos', null, sales, 5),
    edge('uso', billing, sales, 7),
  ];

  it('separa las tres señales y conserva cada cantidad intacta', () => {
    const grouped = edgesBySignal(edges);
    expect(Object.keys(grouped).sort()).toEqual([...SIGNALS].sort());
    expect(grouped.datos.map((item) => item.count)).toEqual([5, 2]);
    expect(grouped.uso.map((item) => item.count)).toEqual([7, 7]);
    expect(grouped.servicios.map((item) => item.count)).toEqual([1]);
  });

  it('nunca mezcla señales: cada arista queda en la lista de su propio `kind`', () => {
    const grouped = edgesBySignal(edges);
    for (const signal of SIGNALS) {
      expect(grouped[signal].every((item) => item.kind === signal)).toBe(true);
    }
    const total = SIGNALS.reduce((sum, signal) => sum + grouped[signal].length, 0);
    expect(total).toBe(edges.length);
  });

  it('desempata por origen y destino de forma estable', () => {
    const grouped = edgesBySignal(edges);
    expect(grouped.uso.map((item) => describeNode(item.source))).toEqual([
      { type: 'module', key: 'cobros', name: 'Cobros' },
      { type: 'module', key: 'ventas', name: 'Ventas' },
    ]);
  });

  it('sin aristas devuelve las tres listas vacías', () => {
    expect(edgesBySignal([])).toEqual({ datos: [], uso: [], servicios: [] });
  });

  it('distingue módulo, otro servicio y el grupo sin módulo', () => {
    expect(describeNode(sales)).toEqual({ type: 'module', key: 'ventas', name: 'Ventas' });
    expect(describeNode({ service: 'facturacion' })).toEqual({ type: 'service', slug: 'facturacion' });
    expect(describeNode(null)).toEqual({ type: 'none' });
  });
});

describe('relaciones locales, externas y sin resolver', () => {
  function relation(source: string, field: string, scope: GraphRelation['scope'], target: string | null): GraphRelation {
    return { source, field, kind: 'fk', to: target ?? 'x.Y', scope, on_delete: null, null: false, related_name: null, through: null, target };
  }

  it('clasifica con la misma regla que el markdown del hub', () => {
    expect(relationBucket({ scope: 'local', target: 'a.B' })).toBe('local');
    expect(relationBucket({ scope: 'external', target: null })).toBe('external');
    expect(relationBucket({ scope: 'unresolved', target: null })).toBe('unresolved');
    // Local pero el destino ya no está en el código: no resuelve a un modelo vigente.
    expect(relationBucket({ scope: 'local', target: null })).toBe('unresolved');
  });

  it('cuenta por tipo y ordena locales, externas y sin resolver', () => {
    const rows = [
      relation('b.B', 'u', 'unresolved', null),
      relation('b.B', 'x', 'external', null),
      relation('b.B', 'a', 'local', 'a.A'),
      relation('a.A', 'z', 'local', 'b.B'),
    ];
    expect(countByBucket(rows)).toEqual({ local: 2, external: 1, unresolved: 1 });
    expect(sortRelations(rows).map((item) => `${item.source}.${item.field}`)).toEqual(['a.A.z', 'b.B.a', 'b.B.x', 'b.B.u']);
  });
});

describe('relaciones declaradas', () => {
  it('cuenta las que no resolvieron y tolera una nota ausente', () => {
    const meaning: ModuleMeaning = {
      slug: 'ventas-datos', title: 'Datos de ventas', body: '', models: [],
      declared_links: [
        { kind: 'publica', to: 'facturacion/timbrado', service: 'facturacion', module: 'timbrado', resolved: true, note: '' },
        { kind: 'usa', to: 'otro/x', service: null, module: null, resolved: false, note: '' },
      ],
    };
    expect(unresolvedDeclared(meaning)).toBe(1);
    expect(unresolvedDeclared(null)).toBe(0);
  });
});

describe('diagrama dentro del markdown del hub', () => {
  const markdown = [
    '# Datos · helpdesk / Ventas',
    '',
    '```mermaid',
    'erDiagram',
    '  ventas_Pedido {',
    '    int id PK',
    '  }',
    '```',
    '',
    '## Significado',
    '',
    'Texto de la nota.',
    '',
    '```mermaid',
    'flowchart LR',
    '```',
    '',
  ].join('\n');

  it('toma solo el primer bloque, que es el que genera el hub', () => {
    expect(extractMermaid(markdown)).toBe('erDiagram\n  ventas_Pedido {\n    int id PK\n  }');
  });

  it('acepta saltos de línea de Windows', () => {
    expect(extractMermaid(markdown.replace(/\n/g, '\r\n'))).toContain('erDiagram');
  });

  it('sin bloque o con bloque vacío no hay diagrama', () => {
    expect(extractMermaid('# solo texto\n')).toBeNull();
    expect(extractMermaid('```mermaid\n\n```')).toBeNull();
  });

  it('quita solo el primer bloque del texto que se muestra preformateado', () => {
    const text = withoutMermaid(markdown);
    expect(text).not.toContain('erDiagram');
    expect(text).toContain('Texto de la nota.');
    expect(text).toContain('flowchart LR');
    expect(text.startsWith('# Datos')).toBe(true);
  });
});
