/**
 * SMART — el diagrama de relaciones entre modelos con React Flow: los modelos del módulo de origen a la izquierda, los del
 * destino a la derecha y una flecha por par, con el campo (o cuántos) como etiqueta. Se carga con `import()` junto con React Flow.
 */
import { MarkerType, type Edge, type EdgeTypes, type NodeTypes } from '@xyflow/react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { FlowCanvas } from '../flow/FlowCanvas';
import type { RelationDiagram } from './relationDiagram';
import { RelationModelNode, type RelationModelNodeType } from './RelationModelNode';

const NODE_TYPES: NodeTypes = { model: RelationModelNode };
const EDGE_TYPES: EdgeTypes = {};
const NODE_W = 230;
const NODE_H = 36;
const ROW = 52;
const GAP = 380;

interface RelationFlowProps {
  diagram: RelationDiagram;
}

export default function RelationFlow({ diagram }: RelationFlowProps): React.ReactElement {
  const { t } = useTranslation();
  const nodes = useMemo<RelationModelNodeType[]>(() => [
    ...diagram.sources.map((node, i): RelationModelNodeType => ({
      id: `s:${node.name}`, type: 'model', position: { x: 0, y: i * ROW }, width: NODE_W, height: NODE_H,
      data: { name: node.name, count: node.count, side: 'source' },
    })),
    ...diagram.targets.map((node, i): RelationModelNodeType => ({
      id: `t:${node.name}`, type: 'model', position: { x: NODE_W + GAP, y: i * ROW }, width: NODE_W, height: NODE_H,
      data: { name: node.name, count: node.count, side: 'target' },
    })),
  ], [diagram]);
  const edges = useMemo<Edge[]>(() => diagram.links.map((link) => ({
    id: `${link.from}>${link.to}`, type: 'default', source: `s:${link.from}`, target: `t:${link.to}`,
    label: link.fields.length === 1 ? link.fields[0] : t('UX.EDGE_DIAGRAM_FIELDS', { total: link.fields.length }),
    markerEnd: { type: MarkerType.ArrowClosed, width: 14, height: 14 },
    style: { strokeWidth: Math.min(1.5 + link.fields.length * 0.8, 5) },
    className: 'cg-redge',
  })), [diagram, t]);
  const rows = Math.max(diagram.sources.length, diagram.targets.length);
  return (
    <FlowCanvas<RelationModelNodeType, Edge>
      nodes={nodes} edges={edges} nodeTypes={NODE_TYPES} edgeTypes={EDGE_TYPES}
      ariaLabel={t('UX.EDGE_DIAGRAM_TITLE')} layoutKey={`${diagram.sources.length}.${diagram.targets.length}.${diagram.links.length}`}
      height={Math.min(560, Math.max(220, rows * ROW + 90))} minFitZoom={0.5} isDraggable
    />
  );
}
