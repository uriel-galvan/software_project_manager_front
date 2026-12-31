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
import { buildGeneralGraph, buildLinkGraph, type LinkEdge, type LinkEnd } from './linkLayout';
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
  side: 'source' | 'target' | 'both';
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
      {data.side !== 'source' ? <Handle type="target" position={Position.Left} isConnectable={false} className="cg-fhandle" /> : null}
      {data.showService ? <span className="ld-service">{data.name}</span> : null}
      <span className="ld-route">
        {end.method ? <MethodBadge method={end.method} /> : null}
        <span className="cp-code ld-path" title={end.label}>{end.label}</span>
      </span>
      {data.side !== 'target' ? <Handle type="source" position={Position.Right} isConnectable={false} className="cg-fhandle" /> : null}
    </div>
  );
}

const NODE_TYPES: NodeTypes = { end: EndCard };
const EDGE_TYPES: EdgeTypes = {};

interface LinkDiagramProps {
  links: readonly GraphLink[];
  /** Con el servicio central: grafo general de tres columnas (quien lo llama, el servicio, a quien llama). */
  centerSlug?: string;
  ariaLabel: string;
  serviceName: (slug: string) => string;
  onOpenEndpoint: (service: string, endpointId: number) => void;
  /** Se pinta dentro del lienzo (panel con la documentación del endpoint tocado). */
  children?: React.ReactNode;
}

interface Columns { columns: LinkEnd[][]; edges: LinkEdge[] }

export default function LinkDiagram(props: LinkDiagramProps): React.ReactElement {
  const { t } = useTranslation();
  const { links, centerSlug, serviceName, onOpenEndpoint } = props;
  const graph = useMemo<Columns>(() => {
    if (centerSlug) return buildGeneralGraph(links, centerSlug);
    const plain = buildLinkGraph(links);
    return { columns: [plain.sources, plain.targets], edges: plain.edges };
  }, [links, centerSlug]);
  const manyServices = graph.columns.map((ends) => new Set(ends.map((end) => end.service)).size > 1);

  const { nodes, edges } = useMemo(() => {
    const last = graph.columns.length - 1;
    const list: EndNode[] = graph.columns.flatMap((ends, column) => ends.map((end, index) => ({
      id: end.key, type: 'end' as const, position: { x: column * COLUMN_X, y: index * (NODE_H + GAP) }, width: NODE_W, height: NODE_H,
      data: {
        end, name: serviceName(end.service), onOpen: onOpenEndpoint, showService: manyServices[column] ?? false,
        side: column === 0 ? 'source' as const : column === last ? 'target' as const : 'both' as const,
      },
    })));
    const arrows: Edge[] = graph.edges.map((edge) => ({
      id: edge.id, type: 'smoothstep', source: edge.source, target: edge.target, label: compactNumber(edge.calls),
      markerEnd: { type: MarkerType.ArrowClosed, width: 14, height: 14 },
      className: edge.errors > 0 ? 'cg-gedge is-error' : edge.stale ? 'cg-gedge is-stale' : 'cg-gedge',
      style: { strokeWidth: Math.max(1, Math.min(4, Math.log10(Math.max(10, edge.calls)) * 1.1)) },
    }));
    return { nodes: list, edges: arrows };
  }, [graph, serviceName, onOpenEndpoint, manyServices.join(',')]);

  const rows = Math.max(1, ...graph.columns.map((ends) => ends.length));
  return (
    <FlowCanvas<EndNode, Edge>
      nodes={nodes} edges={edges} nodeTypes={NODE_TYPES} edgeTypes={EDGE_TYPES}
      ariaLabel={props.ariaLabel || t('UX.LINK_ARIA')}
      layoutKey={graph.edges.map((edge) => edge.id).join(',')}
      height={Math.min(560, Math.max(280, rows * (NODE_H + GAP) + 40))} hasMiniMap={rows > 8} minFitZoom={0.5}
    >
      {props.children}
    </FlowCanvas>
  );
}
