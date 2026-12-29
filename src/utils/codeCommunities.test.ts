import { describe, expect, it } from 'vitest';
import type { CodeCommunitiesWire } from '@/types/codeCommunities';
import { communitiesFromWire, groupOf, modularityStrength } from './codeCommunities';

const WIRE: CodeCommunitiesWire = {
  available: true,
  level: 'app',
  commit: 'abc123',
  scope: 'domain',
  modularity: 0.42,
  groups: [
    { id: 1, modules: ['apis.a', 'apis.b'], lines: 300, models: 4, internal_weight: 12 },
    { id: 2, modules: ['apis.c'], lines: 50, models: 1, internal_weight: 0 },
  ],
  isolated: ['apis.solo'],
  excluded: ['config'],
  between: [{ from_group: 1, to_group: 2, weight: 6, dependencies: 1,
    edges: [{ source: 'apis.a', target: 'apis.c', weight: 6 }] }],
  between_omitted: 0,
};

describe('grupos de módulos del código', () => {
  it('pasa el cable a camelCase sin perder nada', () => {
    const data = communitiesFromWire(WIRE);
    expect(data.groups[0]).toEqual({ id: 1, modules: ['apis.a', 'apis.b'], lines: 300, models: 4, internalWeight: 12 });
    expect(data.between[0]).toMatchObject({ fromGroup: 1, toGroup: 2, weight: 6, dependencies: 1 });
    expect(data.isolated).toEqual(['apis.solo']);
    expect(data.excluded).toEqual(['config']);
  });

  it('sin grafo publicado: vacío y no disponible', () => {
    const data = communitiesFromWire({ available: false, level: 'subpackage' });
    expect(data).toMatchObject({ isAvailable: false, level: 'subpackage', groups: [], between: [], commit: null });
  });

  it('dice en palabras qué tan separados quedan', () => {
    expect(modularityStrength(0.2)).toBe('weak');
    expect(modularityStrength(0.3)).toBe('moderate');
    expect(modularityStrength(0.4)).toBe('strong');
  });

  it('encuentra el grupo de un módulo, o ninguno si quedó aislado', () => {
    const data = communitiesFromWire(WIRE);
    expect(groupOf(data, 'apis.c')?.id).toBe(2);
    expect(groupOf(data, 'apis.solo')).toBeNull();
  });
});
