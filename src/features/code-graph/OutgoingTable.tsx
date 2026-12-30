/** SMART (filtro local) — columna «Depende de N módulos»: filtros y una tabla con la barra de imports y las señales de cada uno. */
import { Fragment, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { CodeNeighbour } from '@/types/codegraph';
import { NeighbourSignals } from './NeighbourSignals';
import { filterCounts, matchesFilter, OUTGOING_FILTERS, samplesOf, totalImports, type OutgoingFilter } from './neighbourModel';
import { SampleList } from './SampleList';

interface OutgoingTableProps {
  neighbours: CodeNeighbour[];
  selected: string;
  onSelectUnit: (unit: string) => void;
  onOpenEdge?: (source: string, target: string) => void;
}

export function OutgoingTable({ neighbours, selected, onSelectUnit, onOpenEdge }: OutgoingTableProps): React.ReactElement {
  const { t } = useTranslation();
  const [filter, setFilter] = useState<OutgoingFilter>('all');
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set());
  const counts = filterCounts(neighbours);
  const rows = neighbours.filter((neighbour) => matchesFilter(neighbour, filter));
  const toggle = (unit: string): void => setOpen((current) => {
    const next = new Set(current);
    if (!next.delete(unit)) next.add(unit);
    return next;
  });
  return (
    <div className="cg-column cg-column--outgoing" data-testid="code-outgoing">
      <header className="cg-colhead cg-colhead--split">
        <div>
          <h3 className="cg-colhead-title cg-colhead-title--out">
            {t('CODEGRAPH.NEIGHBOURS.OUTGOING', { count: neighbours.length })} <span aria-hidden="true">→</span>
          </h3>
          {neighbours.length > 0 ? <p className="cg-muted">{t('UX.NEIGHBOURS_TOTAL', { count: totalImports(neighbours) })}</p> : null}
        </div>
        {neighbours.length > 0 ? (
          <div className="cg-filters" role="group" aria-label={t('UX.NEIGHBOURS_FILTER_ARIA')}>
            {OUTGOING_FILTERS.map((option) => (
              <button key={option} type="button" className={`cg-filter${filter === option ? ' is-active' : ''}`}
                aria-pressed={filter === option} onClick={() => setFilter(option)}>
                {t(`UX.NEIGHBOURS_FILTER_${option.toUpperCase()}`)} ({counts[option]})
              </button>
            ))}
          </div>
        ) : null}
      </header>
      {neighbours.length === 0 ? <p className="cg-muted">{t('CODEGRAPH.NEIGHBOURS.NO_OUTGOING')}</p> : (
        <div className="cg-ntable-wrap">
          <table className="cg-ntable">
            <thead>
              <tr>
                <th scope="col">{t('UX.NEIGHBOURS_COL_MODULE')}</th>
                <th scope="col" className="cg-ntable-center">{t('UX.NEIGHBOURS_COL_IMPORTS')}</th>
                <th scope="col" className="cg-ntable-center">{t('UX.NEIGHBOURS_COL_DEFERRED')}</th>
                <th scope="col">{t('UX.NEIGHBOURS_COL_SIGNALS')}</th>
                <th scope="col"><span className="cp-visually-hidden">{t('CODEGRAPH.NEIGHBOURS.WHERE')}</span></th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ unit, edge, isInCycle }) => {
                const samples = samplesOf(edge);
                const isOpen = open.has(unit);
                return (
                  <Fragment key={unit}>
                    <tr className={isInCycle ? 'is-cycle' : undefined}>
                      <td><button type="button" className="cg-link cp-code" onClick={() => onSelectUnit(unit)}>{unit}</button></td>
                      <td className="cg-ntable-center"><strong>{edge.imports}</strong></td>
                      <td className="cg-ntable-center">{edge.deferred}</td>
                      <td><NeighbourSignals edge={edge} isInCycle={isInCycle} /></td>
                      <td className="cg-ntable-act">
                        {samples.length > 0 || onOpenEdge ? (
                          <button type="button" className="cg-expander" aria-expanded={isOpen}
                            aria-label={t('UX.NEIGHBOURS_EXPAND_ARIA', { unit })} onClick={() => toggle(unit)}>{isOpen ? '▾' : '▸'}</button>
                        ) : null}
                      </td>
                    </tr>
                    {isOpen ? (
                      <tr className="cg-ntable-detail">
                        <td colSpan={5}>
                          {samples.length > 0 ? <SampleList samples={samples} omitted={edge.samplesOmitted} /> : null}
                          {onOpenEdge ? (
                            <button type="button" className="cg-link" data-testid="neighbour-detail"
                              aria-label={t('UX.EXPLORER_NEIGHBOUR_DETAIL_ARIA', { source: selected, target: unit })}
                              onClick={() => onOpenEdge(selected, unit)}>{t('UX.EXPLORER_NEIGHBOUR_DETAIL')}</button>
                          ) : null}
                        </td>
                      </tr>
                    ) : null}
                  </Fragment>
                );
              })}
              {rows.length === 0 ? <tr><td colSpan={5} className="cg-muted">{t('UX.NEIGHBOURS_FILTER_EMPTY')}</td></tr> : null}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
