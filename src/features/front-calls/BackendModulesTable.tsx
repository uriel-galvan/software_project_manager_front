/**
 * DUMB — por módulo del código del backend, qué módulos del front lo usan. Es la vista para decidir cortes:
 * un módulo del backend usado por un solo módulo del front se puede ir con él; uno usado por varios es compartido.
 */
import { useTranslation } from 'react-i18next';
import { exactNumber } from '@/utils/format';
import { shortUnit, type BackendModuleUsage } from '@/utils/frontCalls';

interface BackendModulesTableProps {
  usage: readonly BackendModuleUsage[];
  roots: readonly string[];
  /** Nombre del módulo del front al que se limita la tabla, o `null` si es todo el front. */
  scope: string | null;
  onSelectUnit: (unit: string) => void;
  onClearScope: () => void;
}

export function BackendModulesTable(props: BackendModulesTableProps): React.ReactElement {
  const { t } = useTranslation();
  return (
    <section className="cp-card fc-panel" aria-label={t('FRONTCALLS.BACKEND_TITLE')}>
      <div className="fc-heading">
        <h2>{props.scope ? t('FRONTCALLS.BACKEND_TITLE_SCOPED', { unit: props.scope }) : t('FRONTCALLS.BACKEND_TITLE')}</h2>
        {props.scope ? (
          <button type="button" className="fc-link" onClick={props.onClearScope}>{t('FRONTCALLS.CLEAR_SCOPE')}</button>
        ) : <span className="fc-muted">{t('FRONTCALLS.BACKEND_HINT')}</span>}
      </div>
      {props.usage.length === 0 ? (
        <p className="fc-muted">{t('FRONTCALLS.BACKEND_EMPTY')}</p>
      ) : (
        <div className="fc-table" role="table">
          <div className="fc-row fc-row--head fc-row--backend" role="row">
            <span role="columnheader">{t('FRONTCALLS.COL.BACKEND_UNIT')}</span>
            <span role="columnheader">{t('FRONTCALLS.COL.USED_BY')}</span>
            <span role="columnheader" className="cp-num">{t('FRONTCALLS.COL.ENDPOINTS')}</span>
            <span role="columnheader" className="cp-num">{t('FRONTCALLS.COL.CALLS')}</span>
          </div>
          {props.usage.map((row) => (
            <div key={`${row.backend}/${row.backendUnit}`} role="row" className="fc-row fc-row--backend">
              <span role="cell" className="cp-code">
                {row.backend}
                <span className="fc-muted"> · {row.backendUnit || t('FRONTCALLS.UNKNOWN_MODULE')}</span>
              </span>
              <span role="cell" className="fc-chips">
                {row.frontUnits.length > 1 && !props.scope ? (
                  <span className="fc-chip fc-chip--shared">{t('FRONTCALLS.SHARED', { count: row.frontUnits.length })}</span>
                ) : null}
                {row.frontUnits.map((unit) => (
                  <button key={unit.unit} type="button" className="fc-chip" onClick={() => props.onSelectUnit(unit.unit)}>
                    {shortUnit(unit.unit, props.roots)} <span className="fc-chip-count">{exactNumber(unit.calls)}</span>
                  </button>
                ))}
              </span>
              <span role="cell" className="cp-num">{exactNumber(row.endpoints)}</span>
              <span role="cell" className="cp-num">{exactNumber(row.calls)}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
