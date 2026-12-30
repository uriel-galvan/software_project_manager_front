/** DUMB — un módulo del código como nodo de React Flow: color por papel, borde de ciclo y marca de documentado. */
import { Handle, Position, type Node, type NodeProps } from '@xyflow/react';
import type { CodeRole } from '@/types/codegraph';

export interface ModuleNodeData extends Record<string, unknown> {
  label: string;
  fullName: string;
  role: CodeRole | null;
  cycle: number | null;
  isDocumented: boolean;
  isSelected: boolean;
  isDimmed: boolean;
  isMatch: boolean;
  ariaLabel: string;
  onSelect: (unit: string, additive?: boolean) => void;
  onOpen: (unit: string) => void;
}

export type ModuleNodeType = Node<ModuleNodeData, 'module'>;

export function ModuleNode({ id, data }: NodeProps<ModuleNodeType>): React.ReactElement {
  const classes = ['cg-fnode'];
  if (data.role && data.role !== 'domain') classes.push(`cg-fnode--${data.role}`);
  if (data.cycle !== null) classes.push('cg-fnode--cycle');
  if (data.isDocumented) classes.push('cg-fnode--doc');
  if (data.isSelected) classes.push('is-selected');
  if (data.isDimmed) classes.push('is-dimmed');
  if (data.isMatch) classes.push('is-match');
  return (
    <div
      className={classes.join(' ')}
      role="button"
      tabIndex={0}
      aria-label={data.ariaLabel}
      aria-pressed={data.isSelected}
      title={data.fullName}
      data-unit={id}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          data.onSelect(id, event.shiftKey || event.ctrlKey || event.metaKey);
        }
      }}
    >
      <Handle type="target" position={Position.Left} isConnectable={false} className="cg-fhandle" />
      <span className="cg-fnode-label">{data.label}</span>
      <Handle type="source" position={Position.Right} isConnectable={false} className="cg-fhandle" />
    </div>
  );
}
