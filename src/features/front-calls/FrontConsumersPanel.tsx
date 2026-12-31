/**
 * SMART — en la pestaña «Dependencias» de un backend: qué frontends llaman a cada endpoint según su código.
 * Complementa al tráfico: un frontend no reporta llamadas, pero su código dice qué usa. No se pinta si nadie lo llama.
 * Módulos del backend a la izquierda (con filtro); a la derecha, los endpoints del módulo elegido y quién los llama.
 */
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchFrontConsumers } from '@/api/frontcalls.api';
import type { FrontConsumedEndpoint, FrontConsumersDocument } from '@/types/frontcalls';
import { MethodBadge } from '@/components/common/MethodBadge';
import { useAsync } from '@/hooks/useAsync';
import { exactNumber } from '@/utils/format';
import { groupByBackendUnit } from '@/utils/frontCalls';
import { SiteCode } from './SiteCode';
import './front-calls.css';
import { useEnvironment } from '@/stores/hubSelectors';

interface FrontConsumersPanelProps {
  slug: string;
  onOpenEndpoint: (service: string, endpointId: number) => void;
  onOpenService: (service: string) => void;
}

export function FrontConsumersPanel({ slug, onOpenEndpoint, onOpenService }: FrontConsumersPanelProps): React.ReactElement | null {
  const environment = useEnvironment();
  const doc = useAsync((signal) => fetchFrontConsumers(slug, environment, signal), [slug, environment]);
  const data = doc.data;
  if (!data || (data.endpoints.length === 0 && data.hidden_fronts === 0)) return null;
  return <ConsumersView slug={slug} data={data} onOpenEndpoint={onOpenEndpoint} onOpenService={onOpenService} />;
}

const PAGE = 40;
const UNITS_SHOWN = 3;

interface ConsumersViewProps extends FrontConsumersPanelProps {
  data: FrontConsumersDocument;
}

function ConsumersView({ slug, data, onOpenEndpoint, onOpenService }: ConsumersViewProps): React.ReactElement {
  const { t } = useTranslation();
  const [filter, setFilter] = useState('');
  const [picked, setPicked] = useState<string | null>(null);
  const [shown, setShown] = useState(PAGE);
  const fronts = new Set(data.endpoints.flatMap((endpoint) => endpoint.fronts.map((front) => front.service)));
  const groups = useMemo(() => groupByBackendUnit(data.endpoints), [data.endpoints]);
  const needle = filter.trim().toLowerCase();
  const matchesFront = (endpoint: FrontConsumedEndpoint): boolean =>
    endpoint.fronts.some((front) => front.service.toLowerCase().includes(needle) || front.units.some((unit) => unit.toLowerCase().includes(needle)));
  const visible = groups.filter((group) => group.unit.toLowerCase().includes(needle) || group.endpoints.some(matchesFront));
  const current = groups.find((group) => group.unit === picked) ?? visible[0] ?? null;
  const unitLabel = (unit: string): string => unit || t('FRONTCALLS.UNKNOWN_MODULE');
  // Si lo escrito coincide con el módulo del backend se ve todo; si coincide con un módulo del front, solo lo que ese módulo llama.
  const rows = !current || !needle || current.unit.toLowerCase().includes(needle) ? current?.endpoints ?? [] : current.endpoints.filter(matchesFront);
  const pick = (unit: string): void => { setPicked(unit); setShown(PAGE); };

  return (
    <section className="cp-card fc-panel fc-consumers" aria-label={t('FRONTCALLS.CONSUMERS_TITLE')} data-testid="front-consumers">
      <div className="fc-heading">
        <div>
          <h2>{t('FRONTCALLS.CONSUMERS_TITLE')}</h2>
          <span className="fc-muted">
            {t('FRONTCALLS.CONSUMERS_HINT', { endpoints: exactNumber(data.endpoints.length), fronts: exactNumber(fronts.size) })}
          </span>
        </div>
        <input
          type="search" className="cp-input fc-filter" value={filter} placeholder={t('UX.FC_FILTER_MODULE')}
          aria-label={t('UX.FC_FILTER_MODULE')} onChange={(event) => setFilter(event.target.value)}
        />
      </div>
      {data.hidden_fronts > 0 ? <p className="fc-muted">{t('FRONTCALLS.CONSUMERS_HIDDEN', { count: data.hidden_fronts })}</p> : null}
      <div className="fc-split">
        <ul className="fc-modules" aria-label={t('UX.FC_MODULES_ARIA')}>
          {visible.length === 0 ? <li className="fc-muted fc-modules-empty">{t('UX.FC_NO_MODULES')}</li> : null}
          {visible.map((group) => (
            <li key={group.unit}>
              <button type="button" className={`fc-module${group === current ? ' is-selected' : ''}`} aria-pressed={group === current} onClick={() => pick(group.unit)}>
                <span className="cp-code fc-module-name">{unitLabel(group.unit)}</span>
                <span className="fc-module-count">{exactNumber(group.endpoints.length)}</span>
              </button>
            </li>
          ))}
        </ul>
        {current ? (
          <div className="fc-detail">
            <div className="fc-detail-head">
              <strong className="cp-code">{unitLabel(current.unit)}</strong>
              <span className="fc-muted">{t('FRONTCALLS.GROUP_SUMMARY', { count: current.endpoints.length, fronts: current.fronts.join(', ') })}</span>
            </div>
            <div className="fc-table" role="table">
              <div className="fc-row fc-row--head fc-row--consumers" role="row">
                <span role="columnheader">{t('FRONTCALLS.COL.ENDPOINT')}</span>
                <span role="columnheader">{t('FRONTCALLS.COL.USED_BY')}</span>
              </div>
              {rows.slice(0, shown).map((endpoint) => {
                const endpointId = endpoint.endpoint_id;
                return (
                  <div key={`${endpoint.method} ${endpoint.shape}`} role="row" className="fc-row fc-row--consumers">
                    <span role="cell" className="fc-call">
                      <MethodBadge method={endpoint.method} />
                      {endpointId !== null ? (
                        <button type="button" className="fc-link cp-code" onClick={() => onOpenEndpoint(slug, endpointId)}>{endpoint.shape}</button>
                      ) : (
                        <span className="cp-code">{endpoint.shape}</span>
                      )}
                      {endpoint.in_catalog ? null : (
                        <span className="cp-tag fc-tag--warning" title={t('FRONTCALLS.NOT_IN_CATALOG_HINT')}>{t('FRONTCALLS.NOT_IN_CATALOG')}</span>
                      )}
                    </span>
                    <span role="cell" className="fc-fronts">
                      {endpoint.fronts.map((front) => (
                        <span key={front.service} className="fc-front">
                          <button type="button" className="fc-chip" onClick={() => onOpenService(front.service)}>{front.service}</button>
                          <span className="fc-units" title={front.units.join('\n')}>
                            {front.units.slice(0, UNITS_SHOWN).map((unit) => <span key={unit} className="cp-code fc-unit">{unit}</span>)}
                            {front.units.length > UNITS_SHOWN ? <span className="fc-muted">+{front.units.length - UNITS_SHOWN}</span> : null}
                          </span>
                          {front.sites && front.sites.length > 0 ? (
                            <details className="fc-sites">
                              <summary>{t('UX.FC_SITES', { count: front.calls })}</summary>
                              <ul>
                                {front.sites.map((site) => (
                                  <li key={`${site.file}:${site.line}`}>
                                    <span className="cp-code fc-site-at">{site.file}:{site.line}</span>
                                    {site.text ? <SiteCode text={site.text} firstLine={site.line} />
                                      : site.expression ? <span className="cp-code fc-site-expr">{site.expression}</span> : null}
                                  </li>
                                ))}
                                {front.calls > front.sites.length ? <li className="fc-muted">{t('UX.FC_SITES_MORE', { count: front.calls - front.sites.length })}</li> : null}
                              </ul>
                            </details>
                          ) : null}
                        </span>
                      ))}
                    </span>
                  </div>
                );
              })}
            </div>
            <p className="fc-muted fc-detail-foot">
              {t('UX.FC_SHOWING', { shown: Math.min(shown, rows.length), total: rows.length, unit: unitLabel(current.unit) })}
              {shown < rows.length ? (
                <button type="button" className="fc-link" onClick={() => setShown(shown + PAGE)}>{t('UX.FC_MORE', { count: Math.min(PAGE, rows.length - shown) })}</button>
              ) : null}
            </p>
          </div>
        ) : null}
      </div>
    </section>
  );
}
