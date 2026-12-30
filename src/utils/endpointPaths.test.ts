import { describe, expect, it } from 'vitest';
import type { EndpointSummary } from '@/types/api';
import { groupByPath } from './endpointPaths';

const make = (id: number, method: string, path: string): EndpointSummary =>
  ({ regd3_index: id, regd3_method: method, regd3_path_template: path }) as EndpointSummary;

describe('groupByPath', () => {
  it('junta los métodos de una misma ruta y conserva el orden de aparición', () => {
    const rows = groupByPath([make(1, 'DELETE', '/a/{id}/'), make(2, 'GET', '/b/'), make(3, 'GET', '/a/{id}/')]);
    expect(rows.map((row) => row.path)).toEqual(['/a/{id}/', '/b/']);
    expect(rows[0]?.endpoints.map((e) => e.regd3_index)).toEqual([1, 3]);
  });
  it('sin endpoints no hay filas', () => {
    expect(groupByPath([])).toEqual([]);
  });
});
