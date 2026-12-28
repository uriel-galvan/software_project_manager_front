import { describe, expect, it } from 'vitest';
import { plainText, requirementRows } from './endpointDoc';

describe('requirementRows', () => {
  it('ordena lo conocido y pone al final lo que el manifest trae de más', () => {
    const rows = requirementRows({ extra: 'x', idempotente: true, efectos: ['a', 'b'], auth: 'Público' });
    expect(rows.map((row) => row.kind)).toEqual(['auth', 'effects', 'idempotent', 'other']);
    expect(rows[1].values).toEqual(['a', 'b']);
    expect(rows[2].flag).toBe(true);
    expect(rows[3].key).toBe('extra');
  });

  it('descarta los campos vacíos y tolera que no haya nada', () => {
    expect(requirementRows({ efectos: [], auth: '' })).toEqual([]);
    expect(requirementRows(null)).toEqual([]);
  });

  it('un objeto anidado se muestra como texto, no como [object Object]', () => {
    expect(requirementRows({ otro: { a: 1 } })[0].values).toEqual(['{"a":1}']);
  });
});

describe('plainText', () => {
  it('quita negritas, código, enlaces y encabezados', () => {
    expect(plainText('**Lista** los `tickets` de [Helpdesk](http://x)')).toBe('Lista los tickets de Helpdesk');
    expect(plainText('## Título\ncon   saltos')).toBe('Título con saltos');
  });
});
