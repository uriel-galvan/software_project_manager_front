/**
 * DUMB — una dependencia A → B como flecha de React Flow. Sigue la ruta que calculó ELK (con esquinas redondeadas) y,
 * si la persona movió alguno de sus extremos, vuelve al trazo curvo por omisión. Su etiqueta (el número de
 * importaciones) abre el detalle de la dependencia.
 */
import { BaseEdge, EdgeLabelRenderer, getBezierPath, type Edge, type EdgeProps } from '@xyflow/react';
import type { Point } from './layoutTypes';
import { midpoint, roundedPath } from './flowPaths';

export interface DependencyEdgeData extends Record<string, unknown> {
  imports: number;
  isCycle: boolean;
  isDeferredOnly: boolean;
  isActive: boolean;
  isDimmed: boolean;
  /** Respecto del módulo en foco: la flecha entra a él (`in`) o sale de él (`out`); sin foco, `null`/omitido. */
  direction?: 'in' | 'out' | null;
  /** Se escribe el número sobre la flecha (solo las del módulo elegido, o todas si son pocas). */
  hasLabel: boolean;
  route: Point[] | null;
  /** Desplazamiento vertical del número, para que dos flechas en sentidos opuestos no se tapen (0 si se omite). */
  labelOffset?: number;
  /** Texto de la etiqueta cuando no es solo el número de importaciones (por ejemplo «datos 5 · uso 55»). */
  labelText?: string;
  labelTitle: string;
  onOpen: () => void;
}

export type DependencyEdgeType = Edge<DependencyEdgeData, 'dependency'>;

export function DependencyEdge(props: EdgeProps<DependencyEdgeType>): React.ReactElement | null {
  const { data, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, markerEnd, style } = props;
  if (!data) return null;
  const [curve, curveX, curveY] = getBezierPath({ sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition });
  const route = data.route && data.route.length >= 2 ? data.route : null;
  const path = route ? roundedPath(route) : curve;
  const middle = route ? midpoint(route) : { x: curveX, y: curveY };
  const classes = ['cg-fedge'];
  if (data.isCycle) classes.push('cg-fedge--cycle');
  if (data.isDeferredOnly) classes.push('cg-fedge--deferred');
  if (data.direction) classes.push(`cg-fedge--${data.direction}`);
  if (data.isActive) classes.push('is-active');
  if (data.isDimmed) classes.push('is-dimmed');
  return (
    <>
      <BaseEdge path={path} markerEnd={markerEnd} style={style} className={classes.join(' ')} interactionWidth={14} />
      {data.hasLabel ? (
        <EdgeLabelRenderer>
          <button
            type="button"
            className={`cg-fedge-label${data.isCycle ? ' cg-fedge-label--cycle' : ''}${data.direction ? ` cg-fedge-label--${data.direction}` : ''}`}
            style={{ transform: `translate(-50%, -50%) translate(${middle.x}px, ${middle.y + (data.labelOffset ?? 0)}px)` }}
            title={data.labelTitle}
            aria-label={data.labelTitle}
            onClick={data.onOpen}
          >
            {data.labelText ?? data.imports}
          </button>
        </EdgeLabelRenderer>
      ) : null}
    </>
  );
}
