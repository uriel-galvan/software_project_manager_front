/**
 * SMART — el mapa de módulos con React Flow: un nodo por módulo, una flecha por dependencia con su número de
 * importaciones, distribuidos por ELK. Clic en un módulo lo elige (la URL guarda cuál), clic en una flecha abre el
 * detalle de esa dependencia, y lo que la persona arrastre se queda en su navegador. Se carga con `import()`.
 */
import { MarkerType, type EdgeTypes, type NodeTypes } from '@xyflow/react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { CodeGraphLevel } from '@/types/codegraph';
import { DependencyEdge, type DependencyEdgeType } from './DependencyEdge';
import { FlowCanvas } from './FlowCanvas';
import { relatedNodes, type FlowModel } from './flowModel';
import { ModuleNode, type ModuleNodeType } from './ModuleNode';
import { useFlowLayout } from './useFlowLayout';
import { FlowSidePanel } from './FlowSidePanel';
import { usePersistedPositions } from './usePersistedPositions';

const NODE_TYPES: NodeTypes = { module: ModuleNode };
const EDGE_TYPES: EdgeTypes = { dependency: DependencyEdge };
/** Hasta este número de flechas se escribe el número sobre todas; con más, solo sobre las del módulo en foco. */
const LABEL_ALL_UP_TO = 40;

interface DependencyFlowProps {
  slug: string;
  level: CodeGraphLevel;
  model: FlowModel;
  selected: string | null;
  onSelectUnit: (unit: string | undefined) => void;
  onOpenEdge: (source: string, target: string) => void;
}

function arrow(color: string): { type: MarkerType.ArrowClosed; color: string; width: number; height: number } {
  return { type: MarkerType.ArrowClosed, color, width: 14, height: 14 };
}

export default function DependencyFlow(props: DependencyFlowProps): React.ReactElement {
  const { t } = useTranslation();
  const { model, selected } = props;
  const state = useFlowLayout({ nodes: model.nodes, edges: model.edges });
  const saved = usePersistedPositions(`${props.slug}:${props.level}`);
  const [hovered, setHovered] = useState<string | null>(null);
  const focus = hovered ?? selected;
  const related = useMemo(() => (focus ? relatedNodes(model.edges, focus) : null), [model.edges, focus]);
  const isSearching = model.nodes.some((node) => !node.isMatch);
  const layout = state.layout;

  const nodes = useMemo<ModuleNodeType[]>(() => (layout ? model.nodes.map((node) => ({
    id: node.id,
    type: 'module',
    position: saved.positions[node.id] ?? layout.positions[node.id] ?? { x: 0, y: 0 },
    width: node.width,
    height: node.height,
    data: {
      label: node.label, fullName: node.id, role: node.role, cycle: node.cycle, isDocumented: node.isDocumented,
      isSelected: node.id === selected,
      isDimmed: related ? !related.has(node.id) : isSearching && !node.isMatch,
      isMatch: isSearching && node.isMatch,
      ariaLabel: t('UX.EXPLORER_NODE_ARIA', { unit: node.id }),
      onSelect: props.onSelectUnit,
      onOpen: props.onSelectUnit,
    },
  })) : []), [layout, model.nodes, saved.positions, selected, related, isSearching, t, props.onSelectUnit]);

  const edges = useMemo<DependencyEdgeType[]>(() => (layout ? model.edges.map((edge) => {
    const isActive = focus !== null && (edge.source === focus || edge.target === focus);
    // En un mapa grande casi todo está en algún ciclo: pintarlo todo de naranja no dice nada, así que el color
    // de ciclo solo sale al elegir un módulo (los nodos siguen marcando a quien está en un ciclo).
    const showsCycle = edge.isCycle && (focus !== null || !model.isBig);
    const isMoved = edge.source in saved.positions || edge.target in saved.positions;
    const direction = focus === null ? null : edge.target === focus ? 'in' : edge.source === focus ? 'out' : null;
    const color = direction === 'in' ? 'var(--cp-warning)' : direction === 'out' ? 'var(--cp-primary-500)'
      : showsCycle ? 'var(--cp-warning)' : 'var(--cp-text-muted)';
    return {
      id: edge.id,
      type: 'dependency',
      source: edge.source,
      target: edge.target,
      markerEnd: arrow(color),
      style: { strokeWidth: edge.strokeWidth },
      data: {
        direction, imports: edge.imports, isCycle: showsCycle, isDeferredOnly: edge.isDeferredOnly, isActive,
        isDimmed: focus !== null && !isActive,
        hasLabel: isActive || (focus === null && model.edges.length <= LABEL_ALL_UP_TO),
        route: isMoved ? null : layout.routes[edge.id] ?? null,
        labelTitle: t('UX.EXPLORER_EDGE_OPEN', { source: edge.source, target: edge.target, imports: edge.imports }),
        onOpen: () => props.onOpenEdge(edge.source, edge.target),
      },
    };
  }) : []), [layout, model.edges, saved.positions, focus, t, props.onOpenEdge]);

  if (state.error) {
    return <div className="cg-flow cg-flow-state" role="alert">{t('UX.EXPLORER_LAYOUT_ERROR')}</div>;
  }
  if (!layout) {
    return <div className="cg-flow cg-flow-state" role="status">{t('UX.EXPLORER_LAYOUT_LOADING')}</div>;
  }
  const canvas = (
    <FlowCanvas<ModuleNodeType, DependencyEdgeType>
      nodes={nodes}
      edges={edges}
      nodeTypes={NODE_TYPES}
      edgeTypes={EDGE_TYPES}
      ariaLabel={t('UX.EXPLORER_FLOW_ARIA', { count: model.nodes.length })}
      layoutKey={state.key}
      height={Math.min(720, Math.max(420, layout.height + 40))}
      hasMiniMap={model.nodes.length > 12}
      onResetPositions={Object.keys(saved.positions).length > 0 ? saved.reset : undefined}
      onNodeClick={(_, node) => props.onSelectUnit(node.id)}
      onNodeMouseEnter={(_, node) => setHovered(node.id)}
      onNodeMouseLeave={() => setHovered(null)}
      onNodeDragStop={(_, node) => saved.move(node.id, node.position)}
      onEdgeClick={(_, edge) => props.onOpenEdge(edge.source, edge.target)}
      onPaneClick={() => props.onSelectUnit(undefined)}
    />
  );
  if (!selected) return canvas;
  return (
    <div className="cg-flow-layout">
      {canvas}
      <FlowSidePanel unit={selected} edges={model.edges} onSelectUnit={props.onSelectUnit} />
    </div>
  );
}
