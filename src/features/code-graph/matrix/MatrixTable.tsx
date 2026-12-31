/** DUMB — la cuadrícula: la fila depende de la columna; el color es el peso, el triángulo marca los ciclos y la última columna suma la fila. */
import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { cellOf, type MatrixModel } from '../matrixModel';
import { exactNumber } from '@/utils/format';

interface MatrixTableProps {
  model: MatrixModel;
  selected: string | null;
  pair: readonly [string, string] | null;
  onSelectUnit: (unit: string) => void;
  onSelectPair: (source: string, target: string) => void;
}

const HOT_FROM = 58;

export function MatrixTable({ model, selected, pair, onSelectUnit, onSelectPair }: MatrixTableProps): React.ReactElement {
  const { t } = useTranslation();
  const isPair = (source: string, target: string): boolean =>
    pair !== null && ((pair[0] === source && pair[1] === target) || (pair[0] === target && pair[1] === source));

  return (
    <div className="mx-scroll">
      <table className="mx" data-testid="code-matrix">
        <thead>
          <tr>
            <th scope="col" className="mx-corner"><span>{t('UX.EXPLORER_MATRIX_CORNER')}</span></th>
            {model.units.map((unit) => (
              <th key={unit.name} scope="col" title={unit.name} className={unit.name === selected ? 'mx-col is-selected' : 'mx-col'}>
                <span>{unit.name}</span>
              </th>
            ))}
            <th scope="col" className="mx-total-head">{t('UX.EXPLORER_MATRIX_TOTAL')}</th>
          </tr>
        </thead>
        <tbody>
          {model.units.map((row) => (
            <tr key={row.name} className={row.name === selected ? 'is-selected' : undefined}>
              <th scope="row" className="mx-row">
                <button type="button" onClick={() => onSelectUnit(row.name)}>{row.name}</button>
              </th>
              {model.units.map((column) => {
                const colSelected = column.name === selected ? ' is-col' : '';
                if (column.name === row.name) return <td key={column.name} className={`mx-diagonal${colSelected}`} />;
                const cell = cellOf(model, row.name, column.name);
                if (!cell) return <td key={column.name} className={colSelected.trim() || undefined} />;
                const classes = ['mx-cell', cell.isCycle ? 'is-cycle' : '', cell.isDeferred ? 'is-deferred' : '',
                  cell.heat >= HOT_FROM ? 'is-hot' : '', isPair(row.name, column.name) ? 'is-pair' : '', colSelected.trim()]
                  .filter(Boolean).join(' ');
                return (
                  <td key={column.name} className={classes} style={{ '--heat': cell.heat } as CSSProperties}>
                    <button
                      type="button"
                      title={t('CODEGRAPH.MATRIX.CELL_TITLE', {
                        source: row.name, target: column.name,
                        imports: cell.edge.imports, deferred: cell.edge.deferred, relations: cell.edge.relations,
                      })}
                      onClick={() => onSelectPair(row.name, column.name)}
                    >
                      {exactNumber(cell.weight)}
                    </button>
                  </td>
                );
              })}
              <td className="mx-total">{exactNumber(model.totals.get(row.name) ?? 0)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
