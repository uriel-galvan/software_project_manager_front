/**
 * Aristas entre módulos y clasificación de relaciones. Las tres señales (`datos`, `uso`, `servicios`)
 * se mantienen SEPARADAS: aquí no hay ninguna función que las sume en un solo número.
 */
import type {
  EdgeNode,
  GraphRelation,
  ModuleEdge,
  ModuleMeaning,
  OutgoingRelation,
  Signal,
} from '@/types/datamodel';

/** Orden fijo de las señales en pantalla; también las claves de i18n (`DATAMODEL.SIGNAL_<CLAVE>`). */
export const SIGNALS: readonly Signal[] = ['datos', 'uso', 'servicios'];

export type EdgesBySignal = Record<Signal, ModuleEdge[]>;

/** Descripción de un extremo de arista, lista para mostrar sin adivinar su tipo. */
export type NodeLabel =
  | { type: 'module'; key: string; name: string }
  | { type: 'service'; slug: string }
  | { type: 'none' };

export function describeNode(node: EdgeNode): NodeLabel {
  if (node === null) return { type: 'none' };
  if ('service' in node) return { type: 'service', slug: node.service };
  return { type: 'module', key: node.key, name: node.name };
}

function nodeSortKey(node: EdgeNode): string {
  const label = describeNode(node);
  if (label.type === 'module') return `1:${label.name}`;
  if (label.type === 'service') return `2:${label.slug}`;
  return '3:';
}

function compareEdges(a: ModuleEdge, b: ModuleEdge): number {
  return (
    b.count - a.count
    || nodeSortKey(a.source).localeCompare(nodeSortKey(b.source))
    || nodeSortKey(a.target).localeCompare(nodeSortKey(b.target))
  );
}

/** Reparte las aristas en una lista por señal, cada una de mayor a menor cantidad. Nunca mezcla señales. */
export function edgesBySignal(edges: readonly ModuleEdge[]): EdgesBySignal {
  const grouped: EdgesBySignal = { datos: [], uso: [], servicios: [] };
  for (const edge of edges) grouped[edge.kind].push(edge);
  for (const signal of SIGNALS) grouped[signal].sort(compareEdges);
  return grouped;
}

export type RelationBucket = 'local' | 'external' | 'unresolved';

/**
 * Cómo se distingue una relación: `local` resuelve a un modelo vigente del servicio; `external` apunta fuera
 * (Django Auth, otro servicio); lo demás (sin destino conocido o destino retirado) está sin resolver.
 * Es la misma regla con la que el hub arma el markdown.
 */
export function relationBucket(relation: Pick<GraphRelation, 'scope' | 'target'>): RelationBucket {
  if (relation.target !== null) return 'local';
  return relation.scope === 'external' ? 'external' : 'unresolved';
}

export function countByBucket(relations: readonly Pick<GraphRelation, 'scope' | 'target'>[]): Record<RelationBucket, number> {
  const counts: Record<RelationBucket, number> = { local: 0, external: 0, unresolved: 0 };
  for (const relation of relations) counts[relationBucket(relation)] += 1;
  return counts;
}

/** Las relaciones locales primero, luego externas y sin resolver; dentro de cada grupo por origen y campo. */
export function sortRelations(relations: readonly GraphRelation[]): GraphRelation[] {
  const order: Record<RelationBucket, number> = { local: 0, external: 1, unresolved: 2 };
  return [...relations].sort(
    (a, b) =>
      order[relationBucket(a)] - order[relationBucket(b)]
      || a.source.localeCompare(b.source)
      || a.field.localeCompare(b.field),
  );
}

/** Las relaciones que salen de un modelo, para marcar sus campos FK. */
export function relationsOfModel(relations: readonly GraphRelation[], label: string): GraphRelation[] {
  return relations.filter((relation) => relation.source === label);
}

/** Las relaciones declaradas que no resolvieron a un servicio o módulo del hub. */
export function unresolvedDeclared(meaning: ModuleMeaning | null): number {
  return meaning ? meaning.declared_links.filter((link) => !link.resolved).length : 0;
}

/** Las relaciones salientes del detalle de un modelo con la misma forma que las del grafo (`source` = el modelo). */
export function outgoingAsGraph(label: string, relations: readonly OutgoingRelation[]): GraphRelation[] {
  return relations.map((relation) => ({ ...relation, source: label }));
}
