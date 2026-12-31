/**
 * SMART — «Lo usan → Servicio → Usa» como diagrama de React Flow (el mismo lienzo del Explorador): un nodo por
 * servicio vecino, arista con el volumen de llamadas, zoom y arrastre. Se carga con `import()` junto con React Flow.
 */
import { Handle, MarkerType, Position, type Edge, type EdgeTypes, type Node, type NodeProps, type NodeTypes } from '@xyflow/react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { ServiceRef } from '@/components/common/ServiceRef';
import { FlowCanvas } from '@/features/code-graph/flow/FlowCanvas';
import { compactNumber } from '@/utils/format';
import type { LinkSelection } from './links/linkSelection';
import type { ServiceDependency } from '@/types/ui';
import '@/features/endpoint-detail/graphFlow.css';
import './serviceFlow.css';

const NODE_W = 250;
const NODE_H = 64;
const GAP = 14;
const COLUMN_X = 340;
const HEAD_H = 28;

interface NeighbourData extends Record<string, unknown> {
  dependency: ServiceDependency;
  name: string;
  side: 'in' | 'out';
  onSelect: (selection: LinkSelection) => void;
}
type NeighbourNode = Node<NeighbourData, 'neighbour'>;
interface CenterData extends Record<string, unknown> { slug: string; name: string; onSelect: (selection: LinkSelection) => void }
type CenterNode = Node<CenterData, 'center'>;
interface LabelData extends Record<string, unknown> { text: string }
type LabelNode = Node<LabelData, 'label'>;
interface EmptyData extends Record<string, unknown> { text: string }
type EmptyNode = Node<EmptyData, 'empty'>;
type FlowNode = NeighbourNode | CenterNode | LabelNode | EmptyNode;

function NeighbourCard({ data }: NodeProps<NeighbourNode>): React.ReactElement {
  const { t } = useTranslation();
  const { dependency } = data;
  const select = (): void => data.onSelect({ kind: data.side, slug: dependency.slug });
  return (
    <div className={`sf-node${dependency.stale ? ' is-stale' : ''}`} role="button" tabIndex={0}
      onClick={select} onKeyDown={(event) => { if (event.key === 'Enter') select(); }}>
      <Handle type="target" position={Position.Left} isConnectable={false} className="cg-fhandle" />
      <ServiceRef slug={dependency.slug} name={data.name} size={18} />
      <span className="sf-meta">
        <strong className="cp-code">{compactNumber(dependency.calls)}</strong>
        <span>{t('SERVICE.TOUCH_OPERATIONS', { count: dependency.operations })}</span>
        {dependency.reliable ? null : <span className="cp-tag sf-warning">{t('SERVICE.NOT_REPORTING_BADGE')}</span>}
        {dependency.stale ? <span className="cp-tag">{t('SERVICE.STALE_BADGE')}</span> : null}
      </span>
      <Handle type="source" position={Position.Right} isConnectable={false} className="cg-fhandle" />
    </div>
  );
}

function CenterCard({ data }: NodeProps<CenterNode>): React.ReactElement {
  return (
    <div className="sf-center" role="button" tabIndex={0} onClick={() => data.onSelect({ kind: 'center' })}
      onKeyDown={(event) => { if (event.key === 'Enter') data.onSelect({ kind: 'center' }); }}>
      <Handle type="target" position={Position.Left} isConnectable={false} className="cg-fhandle" />
      <ServiceRef slug={data.slug} name={data.name} size={26} iconOnly />
      <strong>{data.name}</strong>
      <span className="cp-code">{data.slug}</span>
      <Handle type="source" position={Position.Right} isConnectable={false} className="cg-fhandle" />
    </div>
  );
}

const ColumnLabel = ({ data }: NodeProps<LabelNode>): React.ReactElement => <div className="sf-label">{data.text}</div>;
const EmptyCard = ({ data }: NodeProps<EmptyNode>): React.ReactElement => <div className="sf-empty">{data.text}</div>;

const NODE_TYPES: NodeTypes = { neighbour: NeighbourCard, center: CenterCard, label: ColumnLabel, empty: EmptyCard };
const EDGE_TYPES: EdgeTypes = {};

interface ServiceFlowProps {
  slug: string;
  name: string;
  incoming: readonly ServiceDependency[];
  outgoing: readonly ServiceDependency[];
  windowDays: number;
  serviceName: (slug: string) => string;
  onSelect: (selection: LinkSelection) => void;
}

export default function ServiceFlow(props: ServiceFlowProps): React.ReactElement {
  const { t } = useTranslation();
  const { slug, name, incoming, outgoing, windowDays, serviceName, onSelect } = props;
  const rows = Math.max(incoming.length, outgoing.length, 1);
  const bodyH = rows * NODE_H + (rows - 1) * GAP;
  const columnY = (count: number, index: number): number => HEAD_H + (bodyH - (count * NODE_H + (count - 1) * GAP)) / 2 + index * (NODE_H + GAP);

  const { nodes, edges } = useMemo(() => {
    const list: FlowNode[] = [];
    const links: Edge[] = [];
    const place = (items: readonly ServiceDependency[], side: 'in' | 'out', x: number): void => {
      list.push({ id: `l:${side}`, type: 'label', position: { x, y: 0 }, width: NODE_W, height: HEAD_H, draggable: false, selectable: false,
        data: { text: t(side === 'in' ? 'UX.SVC_FLOW_USED_BY' : 'UX.SVC_FLOW_USES') } });
      if (items.length === 0) {
        list.push({ id: `e:${side}`, type: 'empty', position: { x, y: columnY(1, 0) }, width: NODE_W, height: NODE_H, draggable: false,
          data: { text: t(side === 'in' ? 'UX.SVC_FLOW_NOBODY' : 'UX.SVC_FLOW_NOTHING', { days: windowDays }) } });
        return;
      }
      items.forEach((dependency, index) => {
        const id = `${side}:${dependency.slug}`;
        list.push({ id, type: 'neighbour', position: { x, y: columnY(items.length, index) }, width: NODE_W, height: NODE_H,
          data: { dependency, name: serviceName(dependency.slug), side, onSelect } });
        links.push({
          id: `${id}>`, type: 'smoothstep', source: side === 'in' ? id : 'center', target: side === 'in' ? 'center' : id,
          label: compactNumber(dependency.calls), markerEnd: { type: MarkerType.ArrowClosed, width: 14, height: 14 },
          className: dependency.stale ? 'cg-gedge is-stale' : 'cg-gedge',
          style: { strokeWidth: Math.max(1, Math.min(5, Math.log10(Math.max(10, dependency.calls)) * 1.1)) },
        });
      });
    };
    place(incoming, 'in', 0);
    place(outgoing, 'out', COLUMN_X * 2);
    list.push({ id: 'center', type: 'center', position: { x: COLUMN_X, y: HEAD_H + bodyH / 2 - 45 }, width: NODE_W, height: 90, draggable: false, data: { slug, name, onSelect } });
    return { nodes: list, edges: links };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [incoming, outgoing, windowDays, slug, name, serviceName, onSelect, t]);

  return (
    <FlowCanvas<FlowNode, Edge>
      nodes={nodes} edges={edges} nodeTypes={NODE_TYPES} edgeTypes={EDGE_TYPES}
      ariaLabel={t('UX.SVC_FLOW_ARIA', { name })}
      layoutKey={`${slug}|${incoming.map((d) => d.slug).join(',')}|${outgoing.map((d) => d.slug).join(',')}`}
      height={Math.min(620, Math.max(300, bodyH + HEAD_H + 70))} minFitZoom={0.5}
    />
  );
}
