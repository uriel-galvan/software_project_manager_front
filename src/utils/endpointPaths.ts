import type { EndpointSummary } from '@/types/api';

export interface PathRow {
  path: string;
  /** Los endpoints que comparten la ruta (uno por método), en el orden recibido. */
  endpoints: EndpointSummary[];
}

/** Junta los endpoints que tienen la misma ruta (GET, POST, DELETE… de lo mismo), conservando el orden de la primera aparición. */
export function groupByPath(endpoints: readonly EndpointSummary[]): PathRow[] {
  const rows = new Map<string, EndpointSummary[]>();
  for (const endpoint of endpoints) {
    const key = endpoint.regd3_path_template;
    rows.set(key, [...(rows.get(key) ?? []), endpoint]);
  }
  return [...rows.entries()].map(([path, items]) => ({ path, endpoints: items }));
}
