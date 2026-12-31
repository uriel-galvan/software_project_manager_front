/**
 * DUMB — mini diagrama de endpoints entre servicios en React Flow: a la izquierda quien llama, a la derecha el
 * endpoint llamado, una arista por enlace con su volumen. Se baja con `import()` junto con React Flow.
 */
import { Handle, MarkerType, Position, type Edge, type EdgeTypes, type Node, type NodeProps, type NodeTypes } from '@xyflow/react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { MethodBadge } from '@/components/common/MethodBadge';
import { FlowCanvas } from '@/features/code-graph/flow/FlowCanvas';
import { compactNumber } from '@/utils/format';
import type { GraphLink } from '@/types/api';
import { buildLinkGraph, type LinkEnd } from './linkLayout';
import '@/features/endpoint-detail/graphFlow.css';
import '../serviceFlow.css';
import './links.css';

const NODE_W = 300;
const NODE_H = 46;
const GAP = 10;
const COLUMN_X = 420;

interface EndData extends Record<string, unknown> {
  end: LinkEnd;
  name: string;
  side: 'source' | 'target';
  showService: boolean;
  onOpen: (service: string, endpointId: number) => void;
}
type EndNode = Node<EndData, 'end'>;

function EndCard({ data }: NodeProps<EndNode>): React.ReactElement {
  const { end } = data;
  const open = (): void => { if (end.endpointId !== null) data.onOpen(end.service, end.endpointId); };
  return (
    <div className={`ld-node${end.endpointId === null ? ' is-static' : ''}`} role={end.endpointId === null ? undefined : 'button'}
      tabIndex={end.endpointId === null ? undefined : 0} onClick={open} onKeyDown={(event) => { if (event.key === 'Enter') open(); }}>
      {data.side === 'target' ? <Handle type="target" position={Position.Left} isConnectable={false} className="cg-fhandle" /> : null}
      {data.showService ? <span className="ld-service">{data.name}</span> : null}
      <span className="ld-route">
        {end.method ? <MethodBadge method={end.method} /> : null}
        <span className="cp-code ld-path" title={end.label}>{end.label}</span>
      </span>
      {data.side === 'source' ? <Handle type="source" position={Position.Right} isConnectable={false} className="cg-fhandle" /> : null}
    </div>
  );
}

const NODE_TYPES: NodeTypes = { end: EndCard };
const EDGE_TYPES: EdgeTypes = {};

interface LinkDiagramProps {
  links: readonly GraphLink[];
  ariaLabel: string;
  serviceName: (slug: string) => string;
  onOpenEndpoint: (service: string, endpointId: number) => void;
}

export default function LinkDiagram(props: LinkDiagramProps): React.ReactElement {
  const { t } = useTranslation();
  const { links, serviceName, onOpenEndpoint } = props;
  const graph = useMemo(() => buildLinkGraph(links), [links]);
  const showSourceService = new Set(graph.sources.map((end) => end.service)).size > 1;
  const showTargetService = new Set(graph.targets.map((end) => end.service)).size > 1;

  const { nodes, edges } = useMemo(() => {
    const place = (ends: LinkEnd[], side: 'source' | 'target', x: number, showService: boolean): EndNode[] =>
      ends.map((end, index) => ({
        id: end.key, type: 'end' as const, position: { x, y: index * (NODE_H + GAP) }, width: NODE_W, height: NODE_H,
        data: { end, name: serviceName(end.service), side, showService, onOpen: onOpenEndpoint },
      }));
    const list = [...place(graph.sources, 'source', 0, showSourceService), ...place(graph.targets, 'target', COLUMN_X, showTargetService)];
    const links: Edge[] = graph.edges.map((edge) => ({
      id: edge.id, type: 'smoothstep', source: edge.source, target: edge.target, label: compactNumber(edge.calls),
      markerEnd: { type: MarkerType.ArrowClosed, width: 14, height: 14 },
      className: edge.errors > 0 ? 'cg-gedge is-error' : edge.stale ? 'cg-gedge is-stale' : 'cg-gedge',
      style: { strokeWidth: Math.max(1, Math.min(4, Math.log10(Math.max(10, edge.calls)) * 1.1)) },
    }));
    return { nodes: list, edges: links };
  }, [graph, serviceName, onOpenEndpoint, showSourceService, showTargetService]);

  const rows = Math.max(graph.sources.length, graph.targets.length, 1);
  return (
    <FlowCanvas<EndNode, Edge>
      nodes={nodes} edges={edges} nodeTypes={NODE_TYPES} edgeTypes={EDGE_TYPES}
      ariaLabel={props.ariaLabel || t('UX.LINK_ARIA')}
      layoutKey={graph.edges.map((edge) => edge.id).join(',')}
      height={Math.min(560, Math.max(160, rows * (NODE_H + GAP) + 40))} hasMiniMap={rows > 8} minFitZoom={0.5}
    />
  );
}
