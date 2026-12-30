/** DUMB — columna «Lo usan N módulos»: una tarjeta por módulo que depende del elegido, con sus señales y su «Dónde». */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { CodeNeighbour } from '@/types/codegraph';
import { NeighbourSignals } from './NeighbourSignals';
import { samplesOf, totalImports } from './neighbourModel';
import { SampleList } from './SampleList';

interface IncomingCardsProps {
  neighbours: CodeNeighbour[];
  /** El módulo elegido: con él y cada vecino se sabe el origen y el destino de la dependencia. */
  selected: string;
  onSelectUnit: (unit: string) => void;
  onOpenEdge?: (source: string, target: string) => void;
}

export function IncomingCards({ neighbours, selected, onSelectUnit, onOpenEdge }: IncomingCardsProps): React.ReactElement {
  const { t } = useTranslation();
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set());
  const toggle = (unit: string): void => setOpen((current) => {
    const next = new Set(current);
    if (!next.delete(unit)) next.add(unit);
    return next;
  });
  return (
    <div className="cg-column cg-column--incoming" data-testid="code-incoming">
      <header className="cg-colhead">
        <h3 className="cg-colhead-title cg-colhead-title--in">
          {t('CODEGRAPH.NEIGHBOURS.INCOMING', { count: neighbours.length })} <span aria-hidden="true">→</span>
        </h3>
        {neighbours.length > 0 ? <p className="cg-muted">{t('UX.NEIGHBOURS_TOTAL', { count: totalImports(neighbours) })}</p> : null}
      </header>
      {neighbours.length === 0 ? <p className="cg-muted">{t('CODEGRAPH.NEIGHBOURS.NO_INCOMING')}</p> : (
        <ul className="cg-list">
          {neighbours.map(({ unit, edge, isInCycle }) => {
            const samples = samplesOf(edge);
            const isOpen = open.has(unit);
            return (
              <li key={unit} className={`cg-ncard${isInCycle ? ' cg-ncard--cycle' : ''}`}>
                <div className="cg-ncard-head">
                  <button type="button" className="cg-link cp-code cg-ncard-name" onClick={() => onSelectUnit(unit)}>{unit}</button>
                  {edge.imports > 0 ? <span className="cg-ncard-count">{t('CODEGRAPH.NEIGHBOURS.IMPORTS', { count: edge.imports })}</span> : null}
                </div>
                <NeighbourSignals edge={edge} isInCycle={isInCycle} withDeferred />
                <div className="cg-ncard-foot">
                  {samples.length > 0 ? (
                    <button type="button" className="cg-link cg-muted" aria-expanded={isOpen} onClick={() => toggle(unit)}>
                      {isOpen ? '▾' : '▸'} {t('CODEGRAPH.NEIGHBOURS.WHERE')}
                    </button>
                  ) : <span />}
                  {onOpenEdge ? (
                    <button type="button" className="cg-link" data-testid="neighbour-detail"
                      aria-label={t('UX.EXPLORER_NEIGHBOUR_DETAIL_ARIA', { source: unit, target: selected })}
                      onClick={() => onOpenEdge(unit, selected)}>
                      {t('UX.EXPLORER_NEIGHBOUR_DETAIL')}
                    </button>
                  ) : null}
                </div>
                {isOpen ? <SampleList samples={samples} omitted={edge.samplesOmitted} /> : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
