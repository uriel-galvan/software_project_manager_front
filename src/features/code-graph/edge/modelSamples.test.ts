import { describe, expect, it } from 'vitest';
import { groupModelSamples } from './modelSamples';

describe('ubicaciones de modelos y migraciones', () => {
  it('agrupa por archivo y ordena por línea', () => {
    const groups = groupModelSamples([
      'apis/a/models.py:30 Pago.factura → apis.b.Factura',
      'apis/a/other.py:2 Otro.x → apis.b.Y',
      'apis/a/models.py:3 Pago.cliente → apis.b.Cliente',
    ]);
    expect(groups.map((group) => group.file)).toEqual(['apis/a/models.py', 'apis/a/other.py']);
    expect(groups[0]?.rows.map((row) => row.line)).toEqual([3, 30]);
    expect(groups[0]?.rows[0]).toEqual({ path: 'apis/a/models.py:3', line: 3, what: 'Pago.cliente → apis.b.Cliente' });
  });

  it('una migración trae su nombre; lo que no tenga forma queda sin línea', () => {
    const [group] = groupModelSamples(['apis/a/migrations/0002_pago.py:9 b.0001_initial']);
    expect(group?.rows[0]?.what).toBe('b.0001_initial');
    expect(groupModelSamples(['raro'])[0]?.rows[0]).toEqual({ path: 'raro', line: null, what: '' });
  });
});
