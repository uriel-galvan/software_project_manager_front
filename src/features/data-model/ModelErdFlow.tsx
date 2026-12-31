/**
 * SMART — el diagrama de un módulo con React Flow: una tarjeta por modelo con sus campos y una flecha por relación
 * (con el nombre del campo). Los modelos de otros módulos que se relacionan salen punteados y solo con su nombre.
 * Se carga con `import()` junto con React Flow.
 */
import { MarkerType, type EdgeTypes, type NodeTypes } from '@xyflow/react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { GraphRelation, ModelSummary, ModelWithFields } from '@/types/datamodel';
import { DependencyEdge, type DependencyEdgeType } from '../code-graph/flow/DependencyEdge';
import { FlowCanvas } from '../code-graph/flow/FlowCanvas';
import { useFlowLayout } from '../code-graph/flow/useFlowLayout';
import { ModelSidePanel } from './ModelSidePanel';
import {
  MODEL_HEADER, MODEL_MAX_FIELDS, MODEL_MORE, MODEL_ROW, ModelNode, type ModelNodeField, type ModelNodeType,
} from './ModelNode';

const NODE_TYPES: NodeTypes = { model: ModelNode };
const EDGE_TYPES: EdgeTypes = { dependency: DependencyEdge };
const MIN_WIDTH = 240;

export interface ErdInput {
  models: readonly ModelWithFields[];
  neighbors: readonly ModelSummary[];
  relations: readonly GraphRelation[];
}

interface ErdNodeSpec {
  id: string;
  fields: ModelNodeField[];
  hidden: number;
  isNeighbour: boolean;
  width: number;
  height: number;
}

/** Los campos que se muestran: primero las llaves (PK, FK, UK) y luego el resto, hasta el tope de la tarjeta. */
export function erdFields(model: ModelWithFields, fkFields: ReadonlySet<string>): { fields: ModelNodeField[]; hidden: number } {
  const all = model.fields.map<ModelNodeField>((field) => ({
    name: field.name, type: field.type,
    badge: field.pk ? 'PK' : fkFields.has(field.name) ? 'FK' : field.unique ? 'UK' : null,
  }));
  const rank = (field: ModelNodeField): number => (field.badge === 'PK' ? 0 : field.badge === 'FK' ? 1 : field.badge === 'UK' ? 2 : 3);
  const ordered = [...all].sort((x, y) => rank(x) - rank(y));
  return { fields: ordered.slice(0, MODEL_MAX_FIELDS), hidden: Math.max(0, ordered.length - MODEL_MAX_FIELDS) };
}

export function erdSpecs(input: ErdInput): ErdNodeSpec[] {
  const own = input.models.map<ErdNodeSpec>((model) => {
    const fk = new Set(input.relations.filter((r) => r.source === model.label && r.kind !== 'm2m').map((r) => r.field));
    const { fields, hidden } = erdFields(model, fk);
    const longest = Math.max(model.label.length, ...fields.map((f) => f.name.length + f.type.length * 0.8));
    return {
      id: model.label, fields, hidden, isNeighbour: false, width: Math.max(MIN_WIDTH, Math.ceil(longest * 7.4) + 60),
      height: MODEL_HEADER + fields.length * MODEL_ROW + (hidden > 0 ? MODEL_MORE : 0),
    };
  });
  const ids = new Set(own.map((spec) => spec.id));
  const related = new Set(input.relations.flatMap((r) => [r.source, r.target ?? '']));
  const outside = input.neighbors.filter((model) => !ids.has(model.label) && related.has(model.label)).map<ErdNodeSpec>((model) => ({
    id: model.label, fields: [], hidden: 0, isNeighbour: true, width: Math.max(MIN_WIDTH, model.label.length * 7.4 + 40), height: MODEL_HEADER,
  }));
  return [...own, ...outside];
}

export default function ModelErdFlow(props: ErdInput & { slug?: string }): React.ReactElement {
  const { t } = useTranslation();
  const [selected, setSelected] = useState<string | null>(null);
  const specs = useMemo(() => erdSpecs(props), [props]);
  const ids = useMemo(() => new Set(specs.map((spec) => spec.id)), [specs]);
  const relations = useMemo(
    () => props.relations.filter((r): r is GraphRelation & { target: string } => r.target !== null && ids.has(r.source) && ids.has(r.target)),
    [props.relations, ids]);
  const state = useFlowLayout({
    nodes: specs.map((spec) => ({ id: spec.id, width: spec.width, height: spec.height })),
    edges: relations.map((r) => ({ id: `${r.source}>${r.target}:${r.field}`, source: r.source, target: r.target })),
  });
  const layout = state.layout;
  const related = useMemo(() => {
    if (selected === null) return null;
    const set = new Set<string>([selected]);
    for (const r of relations) {
      if (r.source === selected) set.add(r.target);
      if (r.target === selected) set.add(r.source);
    }
    return set;
  }, [relations, selected]);

  const nodes = useMemo<ModelNodeType[]>(() => (layout ? specs.map((spec) => ({
    id: spec.id, type: 'model', position: layout.positions[spec.id] ?? { x: 0, y: 0 }, width: spec.width, height: spec.height,
    data: {
      label: spec.id, fields: spec.fields, hidden: spec.hidden, isNeighbour: spec.isNeighbour,
      isDimmed: related ? !related.has(spec.id) : false, isSelected: spec.id === selected, onSelect: setSelected,
    },
  })) : []), [layout, specs, related, selected]);

  const edges = useMemo<DependencyEdgeType[]>(() => (layout ? relations.map((r) => {
    const id = `${r.source}>${r.target}:${r.field}`;
    const isActive = selected !== null && (r.source === selected || r.target === selected);
    const color = isActive ? 'var(--cp-primary-500)' : 'var(--cp-text-muted)';
    return {
      id, type: 'dependency', source: r.source, target: r.target,
      markerEnd: { type: MarkerType.ArrowClosed, color, width: 14, height: 14 }, style: { strokeWidth: isActive ? 2 : 1.2 },
      data: {
        direction: isActive ? (r.source === selected ? 'out' : 'in') : null, imports: 0, labelText: r.field, isCycle: false,
        isDeferredOnly: false, isActive, isDimmed: selected !== null && !isActive, hasLabel: selected === null ? relations.length <= 25 : isActive,
        route: layout.routes[id] ?? null, labelTitle: `${r.source} → ${r.target} (${r.field})`, onOpen: () => setSelected(r.target),
      },
    };
  }) : []), [layout, relations, selected]);

  if (state.error) return <div className="cg-flow cg-flow-state" role="alert">{t('UX.EXPLORER_LAYOUT_ERROR')}</div>;
  if (!layout) return <div className="cg-flow cg-flow-state" role="status">{t('UX.EXPLORER_LAYOUT_LOADING')}</div>;
  return (
    <div className={`dm-erd-split${selected !== null && props.slug ? ' has-side' : ''}`}>
      <FlowCanvas<ModelNodeType, DependencyEdgeType>
        nodes={nodes} edges={edges} nodeTypes={NODE_TYPES} edgeTypes={EDGE_TYPES} ariaLabel={t('UX.ERD_ARIA', { count: specs.length })}
        layoutKey={state.key} height={Math.min(760, Math.max(360, layout.height + 40))} hasMiniMap={specs.length > 8} minFitZoom={0.4}
        onNodeClick={(_, node) => setSelected(node.id)} onPaneClick={() => setSelected(null)}
      />
      {selected !== null && props.slug ? (
        <ModelSidePanel slug={props.slug} label={selected} onClose={() => setSelected(null)} onSelect={setSelected} />
      ) : null}
    </div>
  );
}
