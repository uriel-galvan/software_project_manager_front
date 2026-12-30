/**
 * SMART — el flujo como diagrama de React Flow: un nodo por paso, en el orden de ejecución, con sangría por profundidad.
 * Las flechas que entran a otro módulo se marcan. Se carga con `import()` junto con React Flow; la lista de pasos
 * (`StepList`) dice lo mismo en texto para quien no use el diagrama.
 */
import { MarkerType, type EdgeTypes, type NodeTypes } from '@xyflow/react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { FlowStep } from '@/types/codeFlow';
import { FlowCanvas } from '../flow/FlowCanvas';
import { StepNode, type StepNodeType } from './StepNode';
import type { Edge } from '@xyflow/react';

const NODE_TYPES: NodeTypes = { step: StepNode };
const EDGE_TYPES: EdgeTypes = {};
export const STEP_WIDTH = 200;
export const STEP_HEIGHT = 50;
export const STEP_ROW = STEP_HEIGHT + 10;
export const STEP_INDENT = 230;

/** La posición de cada paso: una fila por paso, en orden, con sangría según su profundidad. */
export function stepPosition(step: Pick<FlowStep, 'index' | 'depth'>): { x: number; y: number } {
  return { x: step.depth * STEP_INDENT, y: step.index * STEP_ROW };
}

interface FlowDiagramProps {
  steps: readonly FlowStep[];
  selected: number | null;
  onSelect: (index: number) => void;
}

export default function FlowDiagram({ steps, selected, onSelect }: FlowDiagramProps): React.ReactElement {
  const { t } = useTranslation();
  const nodes = useMemo<StepNodeType[]>(() => steps.map((step) => ({
    id: String(step.index), type: 'step', position: stepPosition(step), width: STEP_WIDTH, height: STEP_HEIGHT,
    draggable: false, data: { step, isSelected: step.index === selected, onSelect },
  })), [steps, selected, onSelect]);
  const edges = useMemo<Edge[]>(() => steps.flatMap((step): Edge[] => (step.parent === null ? [] : [{
    id: `${step.parent}>${step.index}`, type: 'smoothstep', source: String(step.parent), target: String(step.index),
    markerEnd: { type: MarkerType.ArrowClosed, width: 14, height: 14 },
    className: step.crossesModule ? 'cg-sedge is-crossing' : 'cg-sedge',
    ...(step.crossesModule ? { label: step.module } : {}),
  }])), [steps]);
  return (
    <FlowCanvas<StepNodeType, Edge>
      nodes={nodes} edges={edges} nodeTypes={NODE_TYPES} edgeTypes={EDGE_TYPES}
      ariaLabel={t('UX.FLOW_DIAGRAM_ARIA', { count: steps.length })} layoutKey={steps.map((s) => `${s.index}.${s.depth}`).join('|')}
      height={Math.min(720, Math.max(240, steps.length * STEP_ROW * 0.5 + 80))} minFitZoom={0.3} isDraggable={false}
      onNodeClick={(_, node) => onSelect(Number(node.id))}
    />
  );
}
