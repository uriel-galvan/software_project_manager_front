import { describe, expect, it } from 'vitest';
import type { EndpointSummary } from '@/types/api';
import { groupEndpoints, groupEndpointsByTag, UNTAGGED_GROUP } from './endpointGroups';

const endpoint = (id: number, tags: string[]): EndpointSummary => ({ regd3_index: id, regd3_tags: tags }) as EndpointSummary;
const ids = (items: EndpointSummary[]): number[] => items.map((item) => item.regd3_index);

describe('agrupación de endpoints por etiqueta (B4)', () => {
  it('agrupa por la primera etiqueta, ordena por nombre y deja "sin etiqueta" al final', () => {
    const groups = groupEndpointsByTag([endpoint(1, ['tickets']), endpoint(2, []), endpoint(3, ['accesos']), endpoint(4, ['tickets', 'accesos'])]);
    expect(groups.map((group) => group.key)).toEqual(['accesos', 'tickets', UNTAGGED_GROUP]);
    expect(ids(groups[1].endpoints)).toEqual([1, 4]);
  });

  it('conserva el orden recibido dentro de cada grupo', () => {
    const groups = groupEndpointsByTag([endpoint(9, ['a']), endpoint(2, ['a']), endpoint(5, ['a'])]);
    expect(ids(groups[0].endpoints)).toEqual([9, 2, 5]);
  });

  it('con un filtro de etiqueta activo, el grupo es esa etiqueta aunque no sea la primera', () => {
    const groups = groupEndpointsByTag([endpoint(1, ['tickets', 'accesos']), endpoint(2, ['accesos'])], 'accesos');
    expect(groups.map((group) => group.key)).toEqual(['accesos']);
    expect(ids(groups[0].endpoints)).toEqual([1, 2]);
  });

  it('sin endpoints no hay grupos', () => {
    expect(groupEndpointsByTag([])).toEqual([]);
  });
});

describe('agrupación de endpoints por módulo', () => {
  const inModule = (id: number, key: string, name: string, tags: string[] = ['apis']): EndpointSummary =>
    ({ regd3_index: id, regd3_tags: tags, module: { key, name } }) as EndpointSummary;

  it('agrupa por módulo aunque todos compartan la misma etiqueta, y los sin módulo van al final', () => {
    const groups = groupEndpoints([inModule(1, 'vales', 'Vales'), endpoint(2, ['apis']), inModule(3, 'nomina', 'Nómina'), inModule(4, 'vales', 'Vales')]);
    expect(groups.map((group) => group.label)).toEqual(['Nómina', 'Vales', '']);
    expect(groups.every((group) => group.kind === 'module')).toBe(true);
    expect(groups[2].key).toBe(UNTAGGED_GROUP);
    expect(ids(groups[1].endpoints)).toEqual([1, 4]);
  });

  it('sin ningún módulo cae a la agrupación por etiqueta', () => {
    const groups = groupEndpoints([endpoint(1, ['tickets']), endpoint(2, ['accesos'])]);
    expect(groups.map((group) => group.kind)).toEqual(['tag', 'tag']);
    expect(groups.map((group) => group.key)).toEqual(['accesos', 'tickets']);
  });
});
