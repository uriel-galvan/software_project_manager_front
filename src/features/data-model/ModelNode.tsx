/** DUMB — un modelo como tarjeta de React Flow: su nombre y sus campos (tipo, nombre y PK / FK / UK). */
import { Handle, Position, type Node, type NodeProps } from '@xyflow/react';
import { useTranslation } from 'react-i18next';
import './erd.css';

export interface ModelNodeField {
  name: string;
  type: string;
  badge: 'PK' | 'FK' | 'UK' | null;
}

export interface ModelNodeData extends Record<string, unknown> {
  label: string;
  fields: ModelNodeField[];
  /** Cuántos campos no caben en la tarjeta. */
  hidden: number;
  /** Un modelo de otro módulo: solo se dibuja su nombre. */
  isNeighbour: boolean;
  isDimmed: boolean;
  isSelected: boolean;
  onSelect: (label: string) => void;
}

export type ModelNodeType = Node<ModelNodeData, 'model'>;

export const MODEL_HEADER = 32;
export const MODEL_ROW = 22;
export const MODEL_MORE = 20;
export const MODEL_MAX_FIELDS = 12;

export function ModelNode({ data }: NodeProps<ModelNodeType>): React.ReactElement {
  const { t } = useTranslation();
  const classes = ['dm-erd-node'];
  if (data.isNeighbour) classes.push('is-neighbour');
  if (data.isDimmed) classes.push('is-dimmed');
  if (data.isSelected) classes.push('is-selected');
  return (
    <div className={classes.join(' ')} role="button" tabIndex={0} title={data.label} aria-pressed={data.isSelected}
      onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); data.onSelect(data.label); } }}>
      <Handle type="target" position={Position.Left} isConnectable={false} className="cg-fhandle" />
      <div className="dm-erd-head">{data.label}</div>
      {data.fields.map((field) => (
        <div className="dm-erd-row" key={field.name}>
          <span className="dm-erd-type">{field.type}</span>
          <span className="dm-erd-name">{field.name}</span>
          <span className={`dm-erd-badge${field.badge ? ` dm-erd-badge--${field.badge}` : ''}`}>{field.badge ?? ''}</span>
        </div>
      ))}
      {data.hidden > 0 ? <div className="dm-erd-more">{t('UX.ERD_MORE_FIELDS', { count: data.hidden })}</div> : null}
      <Handle type="source" position={Position.Right} isConnectable={false} className="cg-fhandle" />
    </div>
  );
}
