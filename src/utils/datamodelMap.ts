/** El mapa de módulos del modelo de datos: nodos y vínculos para dibujarlo, sin React. Las tres señales no se suman entre sí. */
import type { EdgeNode, ModuleEdge, Signal } from '@/types/datamodel';
import { describeNode } from './datamodelSignals';

export const NONE_NODE_ID = '__none__';

export interface MapNode {
  id: string;
  /** Texto del nodo; vacío en «sin módulo» (lo pone la pantalla, traducido). */
  label: string;
  kind: 'module' | 'service' | 'none';
}

export interface MapLink {
  id: string;
  source: string;
  target: string;
  counts: Partial<Record<Signal, number>>;
  /** Solo para el grosor de la flecha y el orden; nunca se muestra como cifra. */
  weight: number;
}

export function mapNodeId(node: EdgeNode): string {
  const label = describeNode(node);
  if (label.type === 'module') return label.key;
  if (label.type === 'service') return `service:${label.slug}`;
  return NONE_NODE_ID;
}

function toNode(node: EdgeNode): MapNode {
  const label = describeNode(node);
  if (label.type === 'module') return { id: label.key, label: label.name, kind: 'module' };
  if (label.type === 'service') return { id: `service:${label.slug}`, label: label.slug, kind: 'service' };
  return { id: NONE_NODE_ID, label: '', kind: 'none' };
}

/** Un vínculo por par origen → destino con lo que cuenta cada señal activa; los pares sin ninguna señal activa no salen. */
export function buildModuleMap(edges: readonly ModuleEdge[], enabled: ReadonlySet<Signal>): { nodes: MapNode[]; links: MapLink[] } {
  const nodes = new Map<string, MapNode>();
  const links = new Map<string, MapLink>();
  for (const edge of edges) {
    if (!enabled.has(edge.kind)) continue;
    const source = toNode(edge.source);
    const target = toNode(edge.target);
    if (source.id === target.id) continue;
    nodes.set(source.id, source);
    nodes.set(target.id, target);
    const id = `${source.id}>${target.id}`;
    const link = links.get(id) ?? { id, source: source.id, target: target.id, counts: {}, weight: 0 };
    link.counts[edge.kind] = (link.counts[edge.kind] ?? 0) + edge.count;
    link.weight += edge.count;
    links.set(id, link);
  }
  return { nodes: [...nodes.values()].sort((a, b) => a.label.localeCompare(b.label)), links: [...links.values()] };
}
