/** DUMB — un paso del flujo como nodo de React Flow: papel por color, módulo, y marcas de cruce, datos y corte. */
import { Handle, Position, type Node, type NodeProps } from '@xyflow/react';
import { useTranslation } from 'react-i18next';
import type { FlowStep } from '@/types/codeFlow';
import { shortSymbolName } from '@/utils/codeModule';

export interface StepNodeData extends Record<string, unknown> {
  step: FlowStep;
  isSelected: boolean;
  onSelect: (index: number) => void;
}

export type StepNodeType = Node<StepNodeData, 'step'>;

export function StepNode({ data }: NodeProps<StepNodeType>): React.ReactElement {
  const { t } = useTranslation();
  const { step } = data;
  const writes = step.accesses.some((access) => access.op === 'write');
  const reads = step.accesses.length > 0;
  return (
    <div className={`cg-snode cg-snode--${step.role}${data.isSelected ? ' is-selected' : ''}${step.crossesModule ? ' is-crossing' : ''}`}
      role="button" tabIndex={0} aria-label={t('UX.FLOW_STEP_ARIA', { n: step.index + 1, name: step.qualname })}
      aria-pressed={data.isSelected} title={`${step.file}${step.line ? `:${step.line}` : ''}`}
      onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); data.onSelect(step.index); } }}>
      <Handle type="target" position={Position.Left} isConnectable={false} className="cg-fhandle" />
      <span className="cg-snode-top">
        <span className="cg-step-n">{step.index + 1}</span>
        <span className="cg-snode-role">{t(`UX.FLOW_ROLE_${step.role}`)}</span>
        {reads ? <span className="cg-snode-mark">{t(writes ? 'UX.FLOW_WRITES_SHORT' : 'UX.FLOW_READS_SHORT')}</span> : null}
        {step.cut ? <span className="cg-snode-mark">⋯</span> : null}
      </span>
      <span className="cg-snode-name cp-code">{shortSymbolName(step.qualname)}</span>
      <Handle type="source" position={Position.Bottom} isConnectable={false} className="cg-fhandle" />
    </div>
  );
}
