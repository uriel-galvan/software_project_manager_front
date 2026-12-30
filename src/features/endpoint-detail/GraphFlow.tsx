/**
 * SMART — el grafo de dependencias de un endpoint como diagrama de React Flow (el mismo lienzo del Explorador):
 * una columna por profundidad, un recuadro por servicio y un nodo por endpoint; se arrastra, se hace zoom y se encuadra.
 * Se carga con `import()` junto con React Flow.
 */
import { Handle, MarkerType, Position, type Edge, type EdgeTypes, type Node, type NodeProps, type NodeTypes } from '@xyflow/react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { MethodBadge } from '@/components/common/MethodBadge';
import { ServiceRef } from '@/components/common/ServiceRef';
import { FlowCanvas } from '@/features/code-graph/flow/FlowCanvas';
import { compactNumber, formatDate } from '@/utils/format';
import type { GraphLayout } from './graphLayout';
import type { GraphVizEdge } from '@/types/ui';
import './graphFlow.css';

interface EndpointNodeData extends Record<string, unknown> {
  node: GraphLayout['nodes'][number];
  label: string;
  onOpen: (service: string, endpointId: number) => void;
}
type EndpointNodeType = Node<EndpointNodeData, 'endpoint'>;

interface ServiceNodeData extends Record<string, unknown> { name: string; slug: string }
type ServiceNodeType = Node<ServiceNodeData, 'service'>;
type GraphNode = EndpointNodeType | ServiceNodeType;

function EndpointNode({ data }: NodeProps<EndpointNodeType>): React.ReactElement {
  const { node } = data;
  const isLinkable = node.endpointId !== null && !node.isRoot;
  const open = (): void => { if (isLinkable && node.endpointId !== null) data.onOpen(node.service, node.endpointId); };
  return (
    <div className={`cg-gnode cg-gnode--${node.isRoot ? 'root' : node.kind}${node.stale ? ' is-stale' : ''}${isLinkable ? ' is-link' : ''}`}
      role={isLinkable ? 'button' : undefined} tabIndex={isLinkable ? 0 : undefined} title={node.path}
      onKeyDown={(event) => { if (event.key === 'Enter') open(); }}>
      <Handle type="target" position={Position.Left} isConnectable={false} className="cg-fhandle" />
      <span className="cg-gnode-top">
        <MethodBadge method={node.method} {...(node.kind === 'endpoint' ? {} : { label: data.label })} />
        <span className="cp-code cg-gnode-path">{node.path}</span>
      </span>
      <span className="cg-gnode-meta">
        {node.isRoot ? '' : <strong className="cp-code">{compactNumber(node.calls)}</strong>}
        {node.stale && node.lastSeen ? <span>{formatDate(node.lastSeen)}</span> : null}
      </span>
      <Handle type="source" position={Position.Right} isConnectable={false} className="cg-fhandle" />
    </div>
  );
}

function ServiceNode({ data }: NodeProps<ServiceNodeType>): React.ReactElement {
  return (
    <div className="cg-gservice">
      <ServiceRef slug={data.slug} size={12} iconOnly />
      <span className="cp-code cg-gservice-name">{data.name}</span>
    </div>
  );
}

const NODE_TYPES: NodeTypes = { endpoint: EndpointNode, service: ServiceNode };
const EDGE_TYPES: EdgeTypes = {};

interface GraphFlowProps {
  layout: GraphLayout;
  edges: readonly GraphVizEdge[];
  serviceName: (slug: string) => string;
  onOpenEndpoint: (service: string, endpointId: number) => void;
}

export default function GraphFlow({ layout, edges, serviceName, onOpenEndpoint }: GraphFlowProps): React.ReactElement {
  const { t } = useTranslation();
  const nodes = useMemo<GraphNode[]>(() => {
    const groups = layout.groups.map((group): ServiceNodeType => ({
      id: `g:${group.key}`, type: 'service', position: { x: group.x, y: group.y }, width: group.w, height: group.h, zIndex: 0,
      data: { name: serviceName(group.service), slug: group.service },
    }));
    const members = layout.nodes.map((node): EndpointNodeType => {
      const parent = layout.groups.find((group) => group.service === node.service && node.x >= group.x && node.x < group.x + group.w);
      return {
        id: node.key, type: 'endpoint', zIndex: 1, width: node.w, height: node.h,
        position: parent ? { x: node.x - parent.x, y: node.y - parent.y } : { x: node.x, y: node.y },
        ...(parent ? { parentId: `g:${parent.key}` } : {}),
        data: { node, label: t(node.kind === 'task' ? 'ENDPOINT.KIND_TASK' : 'ENDPOINT.KIND_LABEL'), onOpen: onOpenEndpoint },
      };
    });
    return [...groups, ...members];
  }, [layout, serviceName, onOpenEndpoint, t]);
  const flowEdges = useMemo<Edge[]>(() => {
    const keys = new Set(layout.nodes.map((node) => node.key));
    return edges.filter((edge) => keys.has(edge.from) && keys.has(edge.to)).map((edge) => ({
      id: `${edge.from}>${edge.to}`, type: 'smoothstep', source: edge.from, target: edge.to, label: compactNumber(edge.calls),
      markerEnd: { type: MarkerType.ArrowClosed, width: 14, height: 14 },
      className: edge.stale ? 'cg-gedge is-stale' : 'cg-gedge',
      style: { strokeWidth: Math.max(1, Math.min(5, Math.log10(Math.max(10, edge.calls)) * 1.1)) },
    }));
  }, [layout, edges]);
  return (
    <FlowCanvas<GraphNode, Edge>
      nodes={nodes} edges={flowEdges} nodeTypes={NODE_TYPES} edgeTypes={EDGE_TYPES} hasMiniMap
      ariaLabel={t('UX.DEP_GRAPH_ARIA', { count: layout.nodes.length })}
      layoutKey={layout.nodes.map((node) => node.key).join('|')}
      height={Math.min(640, Math.max(300, layout.height + 90))} minFitZoom={0.4}
    />
  );
}
