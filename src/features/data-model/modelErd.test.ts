import { describe, expect, it } from 'vitest';
import type { GraphRelation, ModelSummary, ModelWithFields } from '@/types/datamodel';
import { erdSpecs } from './ModelErdFlow';

const field = (name: string, extra: Partial<ModelWithFields['fields'][number]> = {}): ModelWithFields['fields'][number] =>
  ({ name, type: 'CharField', pk: false, unique: false, null: false, index: false, db_column: name, max_length: null,
    default: null, choices: null, help: '', origin: 'own', ...extra });
const model = (label: string, fields: ModelWithFields['fields']): ModelWithFields =>
  ({ label, module: null, table: null, kind: 'concrete', in_code: true, field_count: fields.length, fields, constraints: [], endpoints: [] });

describe('erdSpecs', () => {
  const relation = { source: 'a.Pedido', target: 'b.Cliente', field: 'cliente', kind: 'fk' } as GraphRelation;
  it('pone las llaves primero, marca FK y deja el resto debajo', () => {
    const specs = erdSpecs({
      models: [model('a.Pedido', [field('folio'), field('cliente'), field('id', { pk: true })])], neighbors: [], relations: [relation],
    });
    expect(specs[0]?.fields.map((f) => [f.name, f.badge])).toEqual([['id', 'PK'], ['cliente', 'FK'], ['folio', null]]);
  });
  it('recorta las tarjetas largas y dibuja solo los vecinos relacionados', () => {
    const many = Array.from({ length: 20 }, (_, i) => field(`c${i}`));
    const neighbours = [{ label: 'b.Cliente' }, { label: 'z.Ajeno' }] as ModelSummary[];
    const specs = erdSpecs({ models: [model('a.Pedido', many)], neighbors: neighbours, relations: [relation] });
    expect(specs[0]).toMatchObject({ hidden: 8 });
    expect(specs.map((s) => s.id)).toEqual(['a.Pedido', 'b.Cliente']);
    expect(specs[1]?.isNeighbour).toBe(true);
  });
});
