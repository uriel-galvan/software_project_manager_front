import { describe, expect, it } from 'vitest';
import { buildRelationDiagram } from './relationDiagram';

describe('diagrama de relaciones de modelo', () => {
  it('junta los campos que unen el mismo par y cuenta por modelo', () => {
    const diagram = buildRelationDiagram([
      'a/models.py:9 Pago.cliente → apis.b.models.Cliente',
      'a/models.py:10 Pago.dueno → apis.b.models.Cliente',
      'a/models.py:20 Nota.cliente → apis.b.models.Cliente',
      'raro',
    ]);
    expect(diagram.sources).toEqual([{ name: 'Pago', count: 2 }, { name: 'Nota', count: 1 }]);
    expect(diagram.targets).toEqual([{ name: 'Cliente', count: 3 }]);
    expect(diagram.links.find((link) => link.from === 'Pago')?.fields).toEqual(['cliente', 'dueno']);
  });

  it('deja fuera los modelos que sobran y lo dice', () => {
    const samples = Array.from({ length: 13 }, (_, i) => `a.py:${i + 1} M${i}.f → x.T`);
    const diagram = buildRelationDiagram(samples);
    expect(diagram.sources).toHaveLength(10);
    expect(diagram.omitted).toBe(3);
  });

  it('lee los rasgos de la relación y tolera las muestras sin ellos', () => {
    const diagram = buildRelationDiagram([
      'a.py:9 Pago.cliente → b.Cliente | kind=fk | model=a.Pago | on_delete=CASCADE | null | related=pagos',
      'a.py:10 Pago.dueno → b.Cliente',
    ]);
    expect(diagram.links[0]?.relations).toEqual([
      { field: 'cliente', kind: 'fk', onDelete: 'CASCADE', isNullable: true, relatedName: 'pagos', modelLabel: 'a.Pago' },
      { field: 'dueno', kind: null, onDelete: null, isNullable: null, relatedName: null, modelLabel: null },
    ]);
  });
});
