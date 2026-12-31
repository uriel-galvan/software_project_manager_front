/** DUMB — un modelo del diagrama de relaciones como nodo de React Flow: su nombre y cuántas relaciones tiene. */
import { Handle, Position, type Node, type NodeProps } from '@xyflow/react';

export interface RelationModelData extends Record<string, unknown> {
  name: string;
  count: number;
  side: 'source' | 'target';
}

export type RelationModelNodeType = Node<RelationModelData, 'model'>;

export function RelationModelNode({ data }: NodeProps<RelationModelNodeType>): React.ReactElement {
  return (
    <div className={`cg-rnode cg-rnode--${data.side}`} title={`${data.name} · ${data.count}`}>
      {data.side === 'target' ? <Handle type="target" position={Position.Left} isConnectable={false} className="cg-fhandle" /> : null}
      <span className="cg-rnode-name cp-code">{data.name}</span>
      <span className="cg-rnode-count">{data.count}</span>
      {data.side === 'source' ? <Handle type="source" position={Position.Right} isConnectable={false} className="cg-fhandle" /> : null}
    </div>
  );
}
