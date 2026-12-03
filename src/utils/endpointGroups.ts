import type { EndpointSummary } from '@/types/api';

/** Clave del grupo de endpoints sin etiqueta. No puede chocar con una etiqueta real. */
export const UNTAGGED_GROUP = '';

export interface EndpointGroup {
  /** Etiqueta del grupo; `UNTAGGED_GROUP` cuando el endpoint no tiene ninguna. */
  key: string;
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
    .map(([key, items]) => ({ key, endpoints: items }))
    .sort((a, b) => {
      if (a.key === UNTAGGED_GROUP) return 1;
      if (b.key === UNTAGGED_GROUP) return -1;
      return a.key.localeCompare(b.key);
    });
}
