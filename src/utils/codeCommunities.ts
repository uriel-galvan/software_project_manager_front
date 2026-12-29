/** Funciones puras sobre los grupos de módulos del código: sin React, probadas aparte. */
import type { CodeCommunities, CodeCommunitiesWire, CodeCommunity } from '@/types/codeCommunities';

export function communitiesFromWire(wire: CodeCommunitiesWire): CodeCommunities {
  return {
    isAvailable: wire.available,
    level: wire.level,
    commit: wire.commit ?? null,
    scope: wire.scope ?? 'domain',
    modularity: wire.modularity ?? 0,
    groups: (wire.groups ?? []).map((group) => ({
      id: group.id,
      modules: group.modules,
      lines: group.lines,
      models: group.models,
      internalWeight: group.internal_weight,
    })),
    isolated: wire.isolated ?? [],
    excluded: wire.excluded ?? [],
    between: (wire.between ?? []).map((pair) => ({
      fromGroup: pair.from_group,
      toGroup: pair.to_group,
      weight: pair.weight,
      dependencies: pair.dependencies,
      edges: pair.edges,
    })),
    betweenOmitted: wire.between_omitted ?? 0,
  };
}

/** Qué tan separados quedan los grupos, para decirlo en palabras (umbrales usuales de modularidad). */
export type ModularityStrength = 'weak' | 'moderate' | 'strong';

export function modularityStrength(modularity: number): ModularityStrength {
  if (modularity >= 0.4) return 'strong';
  if (modularity >= 0.3) return 'moderate';
  return 'weak';
}

/** El grupo al que pertenece un módulo, o `null` si quedó aislado o fuera del cálculo. */
export function groupOf(communities: CodeCommunities, unit: string): CodeCommunity | null {
  return communities.groups.find((group) => group.modules.includes(unit)) ?? null;
}
