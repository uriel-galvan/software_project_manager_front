import type { EndpointSummary } from '@/types/api';

/** Clave del grupo de endpoints sin etiqueta. No puede chocar con una etiqueta real. */
export const UNTAGGED_GROUP = '';

export interface EndpointGroup {
  /** Etiqueta o clave de módulo del grupo; `UNTAGGED_GROUP` cuando no tiene ninguna. */
  key: string;
  /** Qué agrupa: la etiqueta de OpenAPI o el módulo curado. */
  kind: 'tag' | 'module';
  /** Nombre a mostrar (en módulos, el nombre del módulo; en etiquetas, la etiqueta). */
  label: string;
  endpoints: EndpointSummary[];
}

/**
 * Agrupa por etiqueta conservando el orden recibido dentro de cada grupo (el orden de la tabla).
 * Un endpoint con varias etiquetas va en la primera, salvo que `preferredTag` (filtro activo) lo
 * contenga: así el grupo coincide con lo que la persona pidió. Los grupos salen por nombre y el
 * de "sin etiqueta" al final.
 */
export function groupEndpointsByTag(endpoints: EndpointSummary[], preferredTag = ''): EndpointGroup[] {
  const groups = new Map<string, EndpointSummary[]>();
  for (const endpoint of endpoints) {
    const key = preferredTag && endpoint.regd3_tags.includes(preferredTag)
      ? preferredTag
      : (endpoint.regd3_tags[0] ?? UNTAGGED_GROUP);
    groups.set(key, [...(groups.get(key) ?? []), endpoint]);
  }
  return [...groups.entries()]
    .map(([key, items]) => ({ key, kind: 'tag' as const, label: key, endpoints: items }))
    .sort(byKeyUntaggedLast);
}

function byKeyUntaggedLast(a: EndpointGroup, b: EndpointGroup): number {
  if (a.key === UNTAGGED_GROUP) return 1;
  if (b.key === UNTAGGED_GROUP) return -1;
  return a.label.localeCompare(b.label);
}

/**
 * Agrupa por módulo curado cuando al menos un endpoint lo trae; los que no tienen módulo van a un
 * grupo final «sin módulo». Si ninguno lo trae (servicio sin módulos curados todavía) cae a la
 * agrupación por etiqueta, para que la tabla no se quede en un solo bloque vacío de sentido.
 */
export function groupEndpoints(endpoints: EndpointSummary[], preferredTag = ''): EndpointGroup[] {
  if (!endpoints.some((endpoint) => endpoint.module)) return groupEndpointsByTag(endpoints, preferredTag);
  const groups = new Map<string, EndpointGroup>();
  for (const endpoint of endpoints) {
    const key = endpoint.module?.key ?? UNTAGGED_GROUP;
    const group = groups.get(key) ?? { key, kind: 'module' as const, label: endpoint.module?.name ?? '', endpoints: [] };
    group.endpoints.push(endpoint);
    groups.set(key, group);
  }
  return [...groups.values()].sort(byKeyUntaggedLast);
}
