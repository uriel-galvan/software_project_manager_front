/**
 * SMART — el vecindario de un módulo con React Flow: a la izquierda quién lo usa, al centro él y a la derecha de quién
 * depende. Las posiciones salen de columnas fijas (no hace falta ELK para tres columnas). Clic en una flecha abre la
 * dependencia; clic en un vecino lo elige. Se carga con `import()` junto con React Flow.
 */
import { MarkerType, type EdgeTypes, type NodeTypes } from '@xyflow/react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { CodeNeighbour, CodeUnit } from '@/types/codegraph';
import { DependencyEdge, type DependencyEdgeType } from '../flow/DependencyEdge';
import { FlowCanvas } from '../flow/FlowCanvas';
import { NODE_HEIGHT, nodeWidth } from '../flow/flowModel';
import { ModuleNode, type ModuleNodeType } from '../flow/ModuleNode';

const NODE_TYPES: NodeTypes = { module: ModuleNode };
const EDGE_TYPES: EdgeTypes = { dependency: DependencyEdge };
const ROW = NODE_HEIGHT + 18;
const COLUMN_GAP = 140;

interface ModuleNeighbourhoodProps {
  unit: CodeUnit;
  incoming: readonly CodeNeighbour[];
  outgoing: readonly CodeNeighbour[];
  onSelectUnit: (unit: string) => void;
  onOpenEdge: (source: string, target: string) => void;
}

/** Las posiciones de las tres columnas, centradas en vertical. */
export function neighbourhoodLayout(
  unit: string, incoming: readonly string[], outgoing: readonly string[], widthOf: (name: string) => number,
): Record<string, { x: number; y: number }> {
  const left = Math.max(0, ...incoming.map(widthOf));
  const center = widthOf(unit);
  const rows = Math.max(incoming.length, outgoing.length, 1);
  const place = (names: readonly string[], x: number): Array<[string, { x: number; y: number }]> =>
    names.map((name, index) => [name, { x, y: (index + (rows - names.length) / 2) * ROW }]);
  const centerX = left + COLUMN_GAP;
  return Object.fromEntries([
    ...place(incoming, 0), ...place([unit], centerX), ...place(outgoing, centerX + center + COLUMN_GAP),
  ]);
}

export default function ModuleNeighbourhood(props: ModuleNeighbourhoodProps): React.ReactElement {
  const { t } = useTranslation();
  const { unit, incoming, outgoing } = props;
  const label = (name: string): string => name.split('.').slice(-1)[0] ?? name;
  // Un módulo que aparece a los dos lados (dependencia en ciclo) se dibuja una vez, a la izquierda.
  const left = useMemo(() => incoming.map((n) => n.unit), [incoming]);
  const right = useMemo(() => outgoing.map((n) => n.unit).filter((name) => !left.includes(name)), [outgoing, left]);
  const positions = useMemo(
    () => neighbourhoodLayout(unit.name, left, right, (name) => nodeWidth(label(name))), [unit.name, left, right]);
  const cycle = useMemo(() => new Set([...incoming, ...outgoing].filter((n) => n.isInCycle).map((n) => n.unit)), [incoming, outgoing]);

  const nodes = useMemo<ModuleNodeType[]>(() => Object.entries(positions).map(([id, position]) => ({
    id, type: 'module', position, width: nodeWidth(label(id)), height: NODE_HEIGHT,
    data: {
      label: label(id), fullName: id, role: null, cycle: cycle.has(id) ? 1 : null, isDocumented: false,
      isSelected: id === unit.name, isDimmed: false, isMatch: false,
      ariaLabel: t('UX.EXPLORER_NODE_ARIA', { unit: id }), onSelect: props.onSelectUnit, onOpen: props.onSelectUnit,
    },
  })), [positions, cycle, unit.name, t, props.onSelectUnit]);

  const edges = useMemo<DependencyEdgeType[]>(() => {
    const make = (source: string, target: string, imports: number, isCycle: boolean, offset: number): DependencyEdgeType => ({
      id: `${source}>${target}`, type: 'dependency', source, target,
      markerEnd: { type: MarkerType.ArrowClosed, color: target === unit.name ? 'var(--cp-warning)' : 'var(--cp-primary-500)', width: 14, height: 14 },
      style: { strokeWidth: 1.5 },
      data: {
        direction: target === unit.name ? 'in' : 'out', imports, isCycle, isDeferredOnly: false, isActive: false, isDimmed: false, hasLabel: true, route: null, labelOffset: offset,
        labelTitle: t('UX.EXPLORER_EDGE_OPEN', { source, target, imports }),
        onOpen: () => props.onOpenEdge(source, target),
      },
    });
    // Si el vecino va en los dos sentidos hay dos flechas entre los mismos nodos: sus números se separan.
    return [
      ...incoming.map((n) => make(n.unit, unit.name, n.edge.imports, n.isInCycle, left.includes(n.unit) && outgoing.some((o) => o.unit === n.unit) ? -12 : 0)),
      ...outgoing.map((n) => make(unit.name, n.unit, n.edge.imports, n.isInCycle, left.includes(n.unit) ? 12 : 0)),
    ];
  }, [incoming, outgoing, left, unit.name, t, props.onOpenEdge]);

  const total = Object.keys(positions).length;
  return (
    <FlowCanvas<ModuleNodeType, DependencyEdgeType>
      nodes={nodes} edges={edges} nodeTypes={NODE_TYPES} edgeTypes={EDGE_TYPES}
      ariaLabel={t('UX.MOD_DEPS_ARIA', { unit: unit.name, count: total })}
      layoutKey={`${unit.name}|${left.join(',')}|${right.join(',')}`}
      height={Math.min(560, Math.max(260, Math.max(left.length, right.length) * ROW + 60))}
      onNodeClick={(_, node) => props.onSelectUnit(node.id)}
      onEdgeClick={(_, edge) => props.onOpenEdge(edge.source, edge.target)}
    />
  );
}
