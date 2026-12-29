/**
 * DUMB — matriz módulo × módulo: la fila depende de la columna. Cada celda es imports + FK.
 * Las columnas llevan el número de la fila para que quepan 40 módulos sin texto girado.
 */
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { CodeEdge, CodeUnit } from '@/types/codegraph';
import { cycleIndex, edgeIndex, edgeKey, edgeWeight, isCycleEdge, isDeferredOnly } from '@/utils/codeGraph';
import { exactNumber } from '@/utils/format';

interface DependencyMatrixProps {
  units: CodeUnit[];
  edges: CodeEdge[];
  cycles: string[][];
  selected: string | null;
  isOnlyConnected: boolean;
  onSelectUnit: (unit: string) => void;
  onToggleOnlyConnected: (value: boolean) => void;
}

export function DependencyMatrix(props: DependencyMatrixProps): React.ReactElement {
  const { t } = useTranslation();
  const edges = useMemo(() => edgeIndex(props.edges), [props.edges]);
  const cycles = useMemo(() => cycleIndex(props.cycles), [props.cycles]);

  const cellClass = (source: string, target: string, edge: CodeEdge): string => {
    if (isCycleEdge(cycles, source, target)) return 'cg-cell--cycle';
    return isDeferredOnly(edge) ? 'cg-cell--deferred' : 'cg-cell--edge';
  };

  return (
    <section className="cp-card cg-panel" aria-label={t('CODEGRAPH.MATRIX.TITLE')}>
      <div className="cg-heading">
        <h2>{t('CODEGRAPH.MATRIX.TITLE')}</h2>
        <label style={{ fontSize: 12, display: 'flex', gap: 6, alignItems: 'center' }}>
          <input
            type="checkbox"
            checked={props.isOnlyConnected}
            onChange={(event) => props.onToggleOnlyConnected(event.target.checked)}
          />
          {t('CODEGRAPH.MATRIX.ONLY_CONNECTED')}
        </label>
      </div>
      <p className="cg-muted">{t('CODEGRAPH.MATRIX.HELP')}</p>
      <ul className="cg-legend">
        <li><span className="cg-swatch cg-cell--edge" />{t('CODEGRAPH.MATRIX.LEGEND_EDGE')}</li>
        <li><span className="cg-swatch cg-cell--cycle" />{t('CODEGRAPH.MATRIX.LEGEND_CYCLE')}</li>
        <li><span className="cg-swatch cg-cell--deferred" />{t('CODEGRAPH.MATRIX.LEGEND_DEFERRED')}</li>
      </ul>
      <div className="cg-matrix-scroll">
        <table className="cg-matrix" data-testid="code-matrix">
          <thead>
            <tr>
              <th scope="col">{t('CODEGRAPH.MATRIX.MODULE')}</th>
              {props.units.map((unit, index) => (
                <th key={unit.name} scope="col" title={unit.name}
                  className={unit.name === props.selected ? 'cg-col--selected' : undefined}>
                  {index + 1}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {props.units.map((row, rowIndex) => (
              <tr key={row.name} className={row.name === props.selected ? 'is-selected' : undefined}>
                <th scope="row">
                  <button type="button" className="cg-link cp-code" onClick={() => props.onSelectUnit(row.name)}>
                    {rowIndex + 1}. {row.name}
                  </button>
                </th>
                {props.units.map((column) => {
                  const columnClass = column.name === props.selected ? ' cg-col--selected' : '';
                  if (column.name === row.name) {
                    return <td key={column.name} className={`cg-cell--diagonal${columnClass}`} />;
                  }
                  const edge = edges.get(edgeKey(row.name, column.name));
                  if (!edge) return <td key={column.name} className={columnClass.trim() || undefined} />;
                  return (
                    <td
                      key={column.name}
                      className={`${cellClass(row.name, column.name, edge)}${columnClass}`}
                      title={t('CODEGRAPH.MATRIX.CELL_TITLE', {
                        source: row.name, target: column.name,
                        imports: edge.imports, deferred: edge.deferred, relations: edge.relations,
                      })}
                    >
                      {exactNumber(edgeWeight(edge))}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
