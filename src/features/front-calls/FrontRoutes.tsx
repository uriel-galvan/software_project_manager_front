/** DUMB — las rutas del front: qué URL de la app abre qué componente y de qué módulo es. Plegada por defecto. */
import { useTranslation } from 'react-i18next';
import type { FrontRoute } from '@/types/frontcalls';
import { shortUnit } from '@/utils/frontCalls';

interface FrontRoutesProps {
  routes: readonly FrontRoute[];
  roots: readonly string[];
  onSelectUnit: (unit: string) => void;
}

export function FrontRoutes({ routes, roots, onSelectUnit }: FrontRoutesProps): React.ReactElement {
  const { t } = useTranslation();
  return (
    <details className="cp-card fc-panel fc-routes">
      <summary>
        <span className="fc-routes-title">{t('FRONTCALLS.ROUTES_TITLE', { count: routes.length })}</span>
        <span className="fc-muted">{t('FRONTCALLS.ROUTES_HINT')}</span>
      </summary>
      {routes.length === 0 ? (
        <p className="fc-muted">{t('FRONTCALLS.ROUTES_EMPTY')}</p>
      ) : (
        <div className="fc-table" role="table">
          <div className="fc-row fc-row--head fc-row--routes" role="row">
            <span role="columnheader">{t('FRONTCALLS.COL.PATH')}</span>
            <span role="columnheader">{t('FRONTCALLS.COL.OPENS')}</span>
            <span role="columnheader">{t('FRONTCALLS.COL.UNIT')}</span>
          </div>
          {routes.map((route) => (
            <div key={`${route.path}|${route.file}|${route.line}`} role="row" className="fc-row fc-row--routes">
              <span role="cell" className="cp-code">{route.path}</span>
              <span role="cell" className="fc-where">
                {route.redirect ? (
                  <span className="fc-muted">{t('FRONTCALLS.REDIRECT', { to: route.redirect })}</span>
                ) : (
                  <span className="cp-code" title={route.target}>{route.target.split('/').pop()}</span>
                )}
                {route.lazy ? <span className="cp-tag">{t('FRONTCALLS.LAZY')}</span> : null}
              </span>
              <span role="cell">
                {route.target_unit || route.unit ? (
                  <button type="button" className="fc-link cp-code" onClick={() => onSelectUnit(route.target_unit || route.unit)}>
                    {shortUnit(route.target_unit || route.unit, roots)}
                  </button>
                ) : null}
              </span>
            </div>
          ))}
        </div>
      )}
    </details>
  );
}
