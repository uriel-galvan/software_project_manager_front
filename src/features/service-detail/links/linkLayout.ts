import type { GraphLink } from '@/types/api';

export interface LinkEnd {
  key: string;
  service: string;
  method: string;
  /** Ruta del endpoint, o la operación cruda (`task:…`) cuando no hay endpoint propio. */
  label: string;
  endpointId: number | null;
}

export interface LinkEdge {
  id: string;
  source: string;
  target: string;
  calls: number;
  errors: number;
  stale: boolean;
}

export interface LinkGraph {
  sources: LinkEnd[];
  targets: LinkEnd[];
  edges: LinkEdge[];
}

/** Separa «TAREA/GET /ruta» en método y ruta; lo que no encaja queda como texto y sin método. */
function splitOperation(operation: string): { method: string; label: string } {
  const match = /^([A-Z]+)\s+(\/.*)$/.exec(operation);
  return match ? { method: match[1] ?? '', label: match[2] ?? operation } : { method: '', label: operation };
}

/** Une los enlaces en dos columnas de nodos únicos (quién llama / a qué endpoint) y las aristas entre ellos. */
export function buildLinkGraph(links: readonly GraphLink[]): LinkGraph {
  const sources = new Map<string, LinkEnd>();
  const targets = new Map<string, LinkEnd>();
  const edges: LinkEdge[] = [];
  for (const link of links) {
    const origin = link.source_endpoint
      ? { method: link.source_endpoint.method, label: link.source_endpoint.path }
      : splitOperation(link.source_operation);
    const sourceKey = `s|${link.source_service}|${link.source_endpoint?.id ?? link.source_operation}`;
    if (!sources.has(sourceKey)) {
      sources.set(sourceKey, { key: sourceKey, service: link.source_service, ...origin, endpointId: link.source_endpoint?.id ?? null });
    }
    const targetKey = `t|${link.target_service}|${link.target_endpoint?.id ?? `${link.target_method} ${link.target_path}`}`;
    if (!targets.has(targetKey)) {
      targets.set(targetKey, {
        key: targetKey, service: link.target_service,
        method: link.target_endpoint?.method ?? link.target_method,
        label: link.target_endpoint?.path ?? link.target_path,
        endpointId: link.target_endpoint?.id ?? null,
      });
    }
    edges.push({ id: `${sourceKey}>${targetKey}`, source: sourceKey, target: targetKey, calls: link.calls, errors: link.errors, stale: link.stale });
  }
  return { sources: [...sources.values()], targets: [...targets.values()], edges };
}

/** El grafo general de un servicio: quién lo llama → sus endpoints → a quién llama (tres columnas). */
export interface GeneralGraph {
  columns: [LinkEnd[], LinkEnd[], LinkEnd[]];
  edges: LinkEdge[];
}

/**
 * Une los enlaces que entran al servicio y los que salen en un solo grafo: un endpoint del servicio que recibe y
 * además llama es un único nodo en la columna central, así se ve el camino completo de punta a punta.
 */
export function buildGeneralGraph(links: readonly GraphLink[], slug: string): GeneralGraph {
  const columns: [Map<string, LinkEnd>, Map<string, LinkEnd>, Map<string, LinkEnd>] = [new Map(), new Map(), new Map()];
  const edges = new Map<string, LinkEdge>();
  const addEnd = (column: 0 | 1 | 2, end: Omit<LinkEnd, 'key'>, id: string): string => {
    const key = column === 1 ? `c|${id}` : `${column}|${end.service}|${id}`;
    if (!columns[column].has(key)) columns[column].set(key, { key, ...end });
    return key;
  };
  for (const link of links) {
    const origin = link.source_endpoint
      ? { method: link.source_endpoint.method, label: link.source_endpoint.path }
      : splitOperation(link.source_operation);
    const sourceEnd = { service: link.source_service, ...origin, endpointId: link.source_endpoint?.id ?? null };
    const targetEnd = {
      service: link.target_service,
      method: link.target_endpoint?.method ?? link.target_method,
      label: link.target_endpoint?.path ?? link.target_path,
      endpointId: link.target_endpoint?.id ?? null,
    };
    const sourceId = String(link.source_endpoint?.id ?? link.source_operation);
    const targetId = String(link.target_endpoint?.id ?? `${link.target_method} ${link.target_path}`);
    const incoming = link.target_service === slug;
    const from = addEnd(incoming ? 0 : 1, sourceEnd, sourceId);
    const to = addEnd(incoming ? 1 : 2, targetEnd, targetId);
    const id = `${from}>${to}`;
    if (!edges.has(id)) edges.set(id, { id, source: from, target: to, calls: link.calls, errors: link.errors, stale: link.stale });
  }
  return { columns: [[...columns[0].values()], [...columns[1].values()], [...columns[2].values()]], edges: [...edges.values()] };
}
