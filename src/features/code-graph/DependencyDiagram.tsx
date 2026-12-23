/**
 * DUMB — diagrama de dependencias en SVG: columnas de módulos, flechas de quien usa a quien es usado y un recuadro
 * por ciclo. Al pasar el cursor (o elegir un módulo) se resaltan sus flechas y vecinos; el resto se atenúa.
 */
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { NODE_HEIGHT, relatedTo } from '@/utils/codeGraphLayout';
import type { DiagramEdgeKind, DiagramLayout } from '@/utils/codeGraphLayout';

interface DependencyDiagramProps {
  layout: DiagramLayout;
  selected: string | null;
  isOnlyConnected: boolean;
  onSelectUnit: (unit: string) => void;
  onToggleOnlyConnected: (value: boolean) => void;
}

const KINDS: readonly DiagramEdgeKind[] = ['edge', 'cycle', 'deferred'];

export function DependencyDiagram(props: DependencyDiagramProps): React.ReactElement {
  const { t } = useTranslation();
  const markerId = useId().replace(/:/g, '');
  const [hovered, setHovered] = useState<string | null>(null);
  const { layout } = props;
  const focus = hovered ?? props.selected;
  const related = useMemo(() => (focus ? relatedTo(layout, focus) : null), [layout, focus]);
  const scroller = useRef<HTMLDivElement>(null);

  // El módulo elegido queda al centro del área visible del diagrama, aunque se haya elegido en otra parte.
  useEffect(() => {
    const node = layout.nodes.find((item) => item.name === props.selected);
    const box = scroller.current;
    if (!node || !box) return;
    box.scrollTo?.({
      left: node.x + node.width / 2 - box.clientWidth / 2,
      top: node.y + NODE_HEIGHT / 2 - box.clientHeight / 2,
      behavior: 'smooth',
    });
  }, [layout, props.selected]);

  const edgeState = (source: string, target: string): string => {
    if (!focus) return '';
    return source === focus || target === focus ? ' is-active' : ' is-dimmed';
  };
  const nodeState = (name: string): string => {
    if (name === props.selected) return ' is-selected';
    return related && !related.has(name) ? ' is-dimmed' : '';
  };

  return (
    <section className="cp-card cg-panel" aria-label={t('CODEGRAPH.DIAGRAM.TITLE')}>
      <div className="cg-heading">
        <h2>{t('CODEGRAPH.DIAGRAM.TITLE')}</h2>
        <label className="cg-toggle">
          <input
            type="checkbox"
            checked={props.isOnlyConnected}
            onChange={(event) => props.onToggleOnlyConnected(event.target.checked)}
          />
          {t('CODEGRAPH.MATRIX.ONLY_CONNECTED')}
        </label>
      </div>
      <p className="cg-muted">{t('CODEGRAPH.DIAGRAM.HELP')}</p>
      <ul className="cg-legend">
        <li><span className="cg-line cg-line--edge" />{t('CODEGRAPH.MATRIX.LEGEND_EDGE')}</li>
        <li><span className="cg-line cg-line--cycle" />{t('CODEGRAPH.DIAGRAM.LEGEND_CYCLE')}</li>
        <li><span className="cg-line cg-line--deferred" />{t('CODEGRAPH.MATRIX.LEGEND_DEFERRED')}</li>
        <li>{t('CODEGRAPH.DIAGRAM.LEGEND_WIDTH')}</li>
      </ul>
      <div className="cg-diagram-scroll" ref={scroller}>
        <svg
          className="cg-diagram"
          width={layout.width}
          height={layout.height}
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          role="group"
          aria-label={t('CODEGRAPH.DIAGRAM.ARIA', { count: layout.nodes.length })}
          data-testid="code-diagram"
        >
          <defs>
            {KINDS.map((kind) => (
              <marker key={kind} id={`${markerId}-${kind}`} viewBox="0 0 10 10" refX="10" refY="5"
                markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto">
                <path d="M0,0 L10,5 L0,10 z" className={`cg-arrowhead cg-arrowhead--${kind}`} />
              </marker>
            ))}
          </defs>
          {layout.groups.map((group) => (
            <g key={group.cycle} className="cg-group">
              <rect x={group.x} y={group.y} width={group.width} height={group.height} rx={8} />
              <text x={group.x + 2} y={group.y - 4}>{t('CODEGRAPH.DIAGRAM.CYCLE_LABEL', { n: group.cycle })}</text>
            </g>
          ))}
          {layout.edges.map(({ source, target, path, kind, strokeWidth, edge }) => (
            <g key={`${source}>${target}`} className={`cg-edge cg-edge--${kind}${edgeState(source, target)}`}
              data-edge={`${source}>${target}`}>
              <title>
                {t('CODEGRAPH.MATRIX.CELL_TITLE', {
                  source, target, imports: edge.imports, deferred: edge.deferred, relations: edge.relations,
                })}
              </title>
              <path d={path} className="cg-edge-hit" />
              <path d={path} className="cg-edge-line" strokeWidth={strokeWidth} markerEnd={`url(#${markerId}-${kind})`} />
            </g>
          ))}
          {layout.nodes.map((node) => (
            <g
              key={node.name}
              className={`cg-node${node.cycle !== null ? ' cg-node--cycle' : ''}${nodeState(node.name)}`}
              transform={`translate(${node.x},${node.y})`}
              role="button"
              tabIndex={0}
              aria-label={t('CODEGRAPH.DIAGRAM.NODE_ARIA', { unit: node.name })}
              data-unit={node.name}
              onClick={() => props.onSelectUnit(node.name)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  props.onSelectUnit(node.name);
                }
              }}
              onMouseEnter={() => setHovered(node.name)}
              onMouseLeave={() => setHovered(null)}
              onFocus={() => setHovered(node.name)}
              onBlur={() => setHovered(null)}
            >
              <title>{node.name}</title>
              <rect width={node.width} height={NODE_HEIGHT} rx={4} />
              <text x={node.width / 2} y={NODE_HEIGHT / 2} textAnchor="middle" dominantBaseline="central">
                {node.label}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </section>
  );
}
