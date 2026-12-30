/**
 * SMART — la dependencia A → B dibujada con React Flow: los dos módulos, la flecha con su número y, si hay camino de
 * vuelta, los módulos y flechas intermedios en naranja. Se carga con `import()` junto con React Flow.
 */
import { MarkerType, type EdgeTypes, type NodeTypes } from '@xyflow/react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { EdgeDetail } from '@/types/codeEdgeDetail';
import { DependencyEdge, type DependencyEdgeType } from '../flow/DependencyEdge';
import { FlowCanvas } from '../flow/FlowCanvas';
import { nodeWidth, NODE_HEIGHT } from '../flow/flowModel';
import { ModuleNode, type ModuleNodeType } from '../flow/ModuleNode';
import { useFlowLayout } from '../flow/useFlowLayout';

const NODE_TYPES: NodeTypes = { module: ModuleNode };
const EDGE_TYPES: EdgeTypes = { dependency: DependencyEdge };

interface EdgeMiniFlowProps {
  detail: EdgeDetail;
  onOpenEdge: (source: string, target: string) => void;
  onSelectUnit: (unit: string) => void;
}

export function shortName(name: string): string {
  return name.split('.').slice(-1)[0] ?? name;
}

/** Los nodos y flechas que se dibujan: A → B y, si lo hay, el camino de B a A. */
export function miniGraph(detail: EdgeDetail): { nodes: string[]; edges: Array<{ source: string; target: string; imports: number | null; isCycle: boolean }> } {
  const edges = [{ source: detail.source, target: detail.target, imports: detail.imports, isCycle: detail.back.exists }];
  for (const hop of detail.back.hops) edges.push({ source: hop.source, target: hop.target, imports: hop.imports, isCycle: true });
  const nodes = [...new Set([detail.source, detail.target, ...edges.flatMap((edge) => [edge.source, edge.target])])];
  return { nodes, edges };
}

export default function EdgeMiniFlow({ detail, onOpenEdge, onSelectUnit }: EdgeMiniFlowProps): React.ReactElement {
  const { t } = useTranslation();
  const graph = useMemo(() => miniGraph(detail), [detail]);
  const state = useFlowLayout({
    nodes: graph.nodes.map((id) => ({ id, width: nodeWidth(shortName(id)), height: NODE_HEIGHT })),
    edges: graph.edges.map((edge) => ({ id: `${edge.source}>${edge.target}`, source: edge.source, target: edge.target })),
  });
  const layout = state.layout;

  const nodes = useMemo<ModuleNodeType[]>(() => (layout ? graph.nodes.map((id) => ({
    id, type: 'module', position: layout.positions[id] ?? { x: 0, y: 0 },
    width: nodeWidth(shortName(id)), height: NODE_HEIGHT, draggable: false,
    data: {
      label: shortName(id), fullName: id, role: null, cycle: detail.back.exists ? 1 : null, isDocumented: false,
      isSelected: id === detail.source || id === detail.target, isDimmed: false, isMatch: false,
      ariaLabel: t('UX.EXPLORER_NODE_ARIA', { unit: id }), onSelect: onSelectUnit, onOpen: onSelectUnit,
    },
  })) : []), [layout, graph, detail, t, onSelectUnit]);

  const edges = useMemo<DependencyEdgeType[]>(() => (layout ? graph.edges.map((edge) => {
    const isMain = edge.source === detail.source && edge.target === detail.target;
    const color = isMain ? 'var(--cp-primary-500)' : 'var(--cp-warning)';
    return {
      id: `${edge.source}>${edge.target}`, type: 'dependency', source: edge.source, target: edge.target,
      markerEnd: { type: MarkerType.ArrowClosed, color, width: 14, height: 14 },
      style: { strokeWidth: isMain ? 3 : 2 },
      data: {
        imports: edge.imports ?? 0, isCycle: edge.isCycle && !isMain, isDeferredOnly: false, isActive: isMain, isDimmed: false,
        hasLabel: edge.imports !== null, labelOffset: isMain ? -12 : 12, route: layout.routes[`${edge.source}>${edge.target}`] ?? null,
        labelTitle: t('UX.EXPLORER_EDGE_OPEN', { source: edge.source, target: edge.target, imports: edge.imports ?? 0 }),
        onOpen: () => onOpenEdge(edge.source, edge.target),
      },
    };
  }) : []), [layout, graph, detail, t, onOpenEdge]);

  if (state.error) return <div className="cg-flow cg-flow-state" role="alert">{t('UX.EXPLORER_LAYOUT_ERROR')}</div>;
  if (!layout) return <div className="cg-flow cg-flow-state" role="status">{t('UX.EXPLORER_LAYOUT_LOADING')}</div>;
  return (
    <FlowCanvas<ModuleNodeType, DependencyEdgeType>
      nodes={nodes} edges={edges} nodeTypes={NODE_TYPES} edgeTypes={EDGE_TYPES}
      ariaLabel={t('UX.EDGE_DIAGRAM_ARIA', { source: detail.source, target: detail.target })}
      layoutKey={state.key} height={Math.min(360, Math.max(200, layout.height + 40))} isDraggable={false}
      onNodeClick={(_, node) => onSelectUnit(node.id)}
      onEdgeClick={(_, edge) => onOpenEdge(edge.source, edge.target)}
    />
  );
}
