/** Del texto `archivo:línea Modelo.campo → destino` que guarda el grafo saca quién apunta a quién (modelo a modelo). */

export interface DiagramNode {
  name: string;
  /** Relaciones que salen o llegan a este modelo. */
  count: number;
}

/** Lo que la relación dice de sí misma; `null` = el grafo no lo trae (índice anterior) o no se pudo resolver. */
export interface RelationTraits {
  field: string;
  kind: string | null;
  onDelete: string | null;
  /** `true` = admite nulos, `false` = obligatoria. */
  isNullable: boolean | null;
  relatedName: string | null;
  /** Etiqueta completa del modelo dueño del campo (`app.Modelo`), para pedir su ficha al hub. */
  modelLabel: string | null;
}

export interface DiagramLink {
  from: string;
  to: string;
  /** Etiqueta completa del modelo destino. */
  toLabel: string;
  fields: string[];
  relations: RelationTraits[];
}

export interface RelationDiagram {
  sources: DiagramNode[];
  targets: DiagramNode[];
  links: DiagramLink[];
  /** Modelos (de uno y otro lado) que no caben y se dejaron fuera. */
  omitted: number;
}

const SAMPLE = /^.+?:\d+\s+([^\s.]+)\.(\S+)\s+→\s+(\S+)((?:\s+\|\s+\S+)*)$/;
export const MAX_NODES = 10;

/** El último tramo del destino (`apis.Global.positions.models.pos_mstr` → `pos_mstr`). */
function shortName(label: string): string {
  return label.split('.').pop() ?? label;
}

function readTraits(field: string, tail: string): RelationTraits {
  const traits: RelationTraits = { field, kind: null, onDelete: null, isNullable: null, relatedName: null, modelLabel: null };
  for (const part of tail.split('|').map((item) => item.trim()).filter(Boolean)) {
    const [key, value] = part.split('=');
    if (key === 'kind') traits.kind = value ?? null;
    else if (key === 'on_delete') traits.onDelete = value ?? null;
    else if (key === 'model') traits.modelLabel = value ?? null;
    else if (key === 'related') traits.relatedName = value ?? null;
    else if (key === 'null') traits.isNullable = true;
    else if (key === 'required') traits.isNullable = false;
  }
  return traits;
}

function top(counts: Map<string, number>): DiagramNode[] {
  return [...counts.entries()].map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export function buildRelationDiagram(samples: readonly string[]): RelationDiagram {
  const sources = new Map<string, number>();
  const targets = new Map<string, number>();
  const links = new Map<string, DiagramLink>();
  for (const sample of samples) {
    const match = SAMPLE.exec(sample);
    if (!match?.[1] || !match[2] || !match[3]) continue;
    const from = match[1];
    const to = shortName(match[3]);
    sources.set(from, (sources.get(from) ?? 0) + 1);
    targets.set(to, (targets.get(to) ?? 0) + 1);
    const key = `${from}\u0000${to}`;
    const link = links.get(key) ?? { from, to, toLabel: match[3], fields: [], relations: [] };
    if (!link.fields.includes(match[2])) {
      link.fields.push(match[2]);
      link.relations.push(readTraits(match[2], match[4] ?? ''));
    }
    links.set(key, link);
  }
  const allSources = top(sources);
  const allTargets = top(targets);
  const keptSources = allSources.slice(0, MAX_NODES);
  const keptTargets = allTargets.slice(0, MAX_NODES);
  const inSources = new Set(keptSources.map((node) => node.name));
  const inTargets = new Set(keptTargets.map((node) => node.name));
  return {
    sources: keptSources,
    targets: keptTargets,
    links: [...links.values()].filter((link) => inSources.has(link.from) && inTargets.has(link.to)),
    omitted: allSources.length - keptSources.length + allTargets.length - keptTargets.length,
  };
}
