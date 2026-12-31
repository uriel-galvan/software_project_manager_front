/**
 * DUMB — lienzo de React Flow con el tema del hub: zoom y desplazamiento, minimapa y botones con textos por i18n.
 * Lo comparten todas las piezas visuales del Explorador (mapa, detalle de dependencia, vecindario, flujos). Se
 * carga con `import()` aparte, junto con `@xyflow/react`, para que quien no abre el Explorador no lo descargue.
 */
import {
  MiniMap, Panel, ReactFlow, ReactFlowProvider, useReactFlow,
  type Edge, type EdgeTypes, type Node, type NodeTypes, type OnNodeDrag, type NodeMouseHandler, type OnNodesChange,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/common/Icon';
import './flow.css';

export interface FlowCanvasProps<N extends Node, E extends Edge> {
  nodes: N[];
  edges: E[];
  nodeTypes: NodeTypes;
  edgeTypes: EdgeTypes;
  ariaLabel: string;
  /** Cambia cuando cambia la distribución: el lienzo vuelve a encuadrar. */
  layoutKey: string;
  height?: number;
  hasMiniMap?: boolean;
  /** El zoom más chico con el que se encuadra todo el diagrama (por omisión 0.6: más chico ya no se lee). */
  minFitZoom?: number;
  isDraggable?: boolean;
  /** Al tocar un nodo el lienzo se acerca a él (por omisión sí); `false` lo deja como está. */
  isAutoZoom?: boolean;
  /** Quitar las posiciones que la persona movió (el botón solo sale si se da). */
  onResetPositions?: (() => void) | undefined;
  onNodeClick?: NodeMouseHandler<N>;
  onNodeDoubleClick?: NodeMouseHandler<N>;
  onNodeMouseEnter?: NodeMouseHandler<N>;
  onNodeMouseLeave?: NodeMouseHandler<N>;
  onNodeDragStop?: OnNodeDrag<N>;
  onEdgeClick?: (event: React.MouseEvent, edge: E) => void;
  onPaneClick?: () => void;
  children?: React.ReactNode;
}

function Controls({ onResetPositions }: { onResetPositions?: (() => void) | undefined }): React.ReactElement {
  const { t } = useTranslation();
  const flow = useReactFlow();
  const button = (icon: string, label: string, action: () => void): React.ReactElement => (
    <button type="button" className="cp-btn cp-btn--icon cg-fcontrol" aria-label={label} title={label} onClick={action}>
      <Icon name={icon} size={18} />
    </button>
  );
  return (
    <Panel position="top-left" className="cg-fcontrols">
      {button('add', t('UX.EXPLORER_ZOOM_IN'), () => { void flow.zoomIn({ duration: 150 }); })}
      {button('remove', t('UX.EXPLORER_ZOOM_OUT'), () => { void flow.zoomOut({ duration: 150 }); })}
      {button('fit_screen', t('UX.EXPLORER_FIT'), () => { void flow.fitView({ duration: 200, padding: 0.1 }); })}
      {onResetPositions ? button('restart_alt', t('UX.EXPLORER_RESET_POSITIONS'), onResetPositions) : null}
    </Panel>
  );
}

type Moved = { key: string; positions: Record<string, { x: number; y: number }> };

/** La flecha sin la ruta de ELK: si un extremo se movió, esa ruta ya no cuadra y la flecha vuelve al trazo curvo. */
function withoutRoute<E extends Edge>(edge: E): E {
  return edge.data && 'route' in edge.data ? { ...edge, data: { ...edge.data, route: null } } : edge;
}

function Canvas<N extends Node, E extends Edge>(props: FlowCanvasProps<N, E>): React.ReactElement {
  const { t } = useTranslation();
  // Lo que la persona arrastra se guarda aquí, aparte de las posiciones calculadas; al cambiar la distribución se descarta.
  const [moved, setMoved] = useState<Moved>({ key: props.layoutKey, positions: {} });
  const positions = useMemo(() => (moved.key === props.layoutKey ? moved.positions : {}), [moved, props.layoutKey]);
  const flow = useReactFlow();
  const { layoutKey, onResetPositions, onNodeClick, isAutoZoom = true } = props;
  const handleNodeClick = useCallback<NodeMouseHandler<N>>((event, node) => {
    if (isAutoZoom) void flow.fitView({ nodes: [{ id: node.id }], duration: 300, padding: 1.2, maxZoom: 1.4 });
    onNodeClick?.(event, node);
  }, [flow, isAutoZoom, onNodeClick]);
  const nodeList = props.nodes;
  const onNodesChange = useCallback<OnNodesChange<N>>((changes) => {
    const next = nodeList.flatMap((node) => changes.getForNode(node.id).flatMap((change) => (
      change.type === 'position' && change.position ? [[node.id, change.position] as const] : [])));
    if (next.length === 0) return;
    setMoved((current) => ({
      key: layoutKey, positions: { ...(current.key === layoutKey ? current.positions : {}), ...Object.fromEntries(next) },
    }));
  }, [layoutKey, nodeList]);
  const nodes = useMemo(
    () => props.nodes.map((node) => (positions[node.id] ? { ...node, position: positions[node.id] ?? node.position } : node)),
    [props.nodes, positions]);
  const edges = useMemo(
    () => props.edges.map((edge) => (edge.source in positions || edge.target in positions ? withoutRoute(edge) : edge)),
    [props.edges, positions]);
  const reset = useMemo(() => (onResetPositions ? () => { setMoved({ key: layoutKey, positions: {} }); onResetPositions(); } : undefined),
    [onResetPositions, layoutKey]);
  return (
    <div className="cg-flow" style={{ height: props.height ?? 520 }} role="group" aria-label={props.ariaLabel}
      data-testid="flow-canvas">
      <ReactFlow<N, E>
        key={props.layoutKey}
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        nodeTypes={props.nodeTypes}
        edgeTypes={props.edgeTypes}
        fitView
        fitViewOptions={{ padding: 0.1, minZoom: props.minFitZoom ?? 0.6, maxZoom: 1 }}
        minZoom={0.1}
        maxZoom={2}
        nodesDraggable={props.isDraggable ?? true}
        nodesConnectable={false}
        nodesFocusable={false}
        edgesFocusable={false}
        elementsSelectable={false}
        onlyRenderVisibleElements
        zoomOnDoubleClick={false}
        onNodeClick={handleNodeClick}
        {...(props.onNodeDoubleClick ? { onNodeDoubleClick: props.onNodeDoubleClick } : {})}
        {...(props.onNodeMouseEnter ? { onNodeMouseEnter: props.onNodeMouseEnter } : {})}
        {...(props.onNodeMouseLeave ? { onNodeMouseLeave: props.onNodeMouseLeave } : {})}
        {...(props.onNodeDragStop ? { onNodeDragStop: props.onNodeDragStop } : {})}
        {...(props.onEdgeClick ? { onEdgeClick: props.onEdgeClick } : {})}
        {...(props.onPaneClick ? { onPaneClick: props.onPaneClick } : {})}
      >
        <Controls onResetPositions={reset} />
        {props.hasMiniMap ? (
          <MiniMap pannable zoomable ariaLabel={t('UX.EXPLORER_MINIMAP')} nodeClassName="cg-mini-node"
            maskColor="var(--cp-overlay-soft)" />
        ) : null}
        {props.children}
      </ReactFlow>
    </div>
  );
}

export function FlowCanvas<N extends Node, E extends Edge>(props: FlowCanvasProps<N, E>): React.ReactElement {
  return <ReactFlowProvider><Canvas<N, E> {...props} /></ReactFlowProvider>;
}
