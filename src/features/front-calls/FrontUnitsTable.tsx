/** DUMB — los módulos del front, cuántas llamadas hace cada uno y a qué backends. */
import { useTranslation } from 'react-i18next';
import type { FrontUnitSummary } from '@/types/frontcalls';
import { exactNumber } from '@/utils/format';
import { shortUnit } from '@/utils/frontCalls';

interface FrontUnitsTableProps {
  units: readonly FrontUnitSummary[];
  roots: readonly string[];
  selected: string | null;
  onSelect: (unit: string) => void;
  onOpenService: (service: string) => void;
}

export function FrontUnitsTable(props: FrontUnitsTableProps): React.ReactElement {
  const { t } = useTranslation();
  return (
    <section className="cp-card fc-panel" aria-label={t('FRONTCALLS.UNITS_TITLE')}>
      <div className="fc-heading">
        <h2>{t('FRONTCALLS.UNITS_TITLE')}</h2>
        <span className="fc-muted">{t('FRONTCALLS.UNITS_HINT')}</span>
      </div>
      <div className="fc-table" role="table">
        <div className="fc-row fc-row--head fc-row--units" role="row">
          <span role="columnheader">{t('FRONTCALLS.COL.UNIT')}</span>
          <span role="columnheader" className="cp-num">{t('FRONTCALLS.COL.CALLS')}</span>
          <span role="columnheader" className="cp-num">{t('FRONTCALLS.COL.MATCHED')}</span>
          <span role="columnheader">{t('FRONTCALLS.COL.BACKENDS')}</span>
        </div>
        {props.units.map((unit) => (
          <div
            key={unit.unit}
            role="row"
            className={`fc-row fc-row--units${props.selected === unit.unit ? ' fc-row--selected' : ''}`}
          >
            <span role="cell">
              <button
                type="button"
                className="fc-link cp-code"
                aria-pressed={props.selected === unit.unit}
                title={unit.unit}
                onClick={() => props.onSelect(unit.unit)}
              >
                {shortUnit(unit.unit, props.roots)}
              </button>
            </span>
            <span role="cell" className="cp-num">{exactNumber(unit.calls)}</span>
            <span role="cell" className="cp-num">{exactNumber(unit.matched)}</span>
            <span role="cell" className="fc-chips">
              {Object.entries(unit.backends).map(([backend, calls]) => (
                <button
                  key={backend}
                  type="button"
                  className="fc-chip"
                  title={t('FRONTCALLS.OPEN_BACKEND', { service: backend })}
                  onClick={() => props.onOpenService(backend)}
                >
                  {backend} <span className="fc-chip-count">{exactNumber(calls)}</span>
                </button>
              ))}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
