/**
 * SMART — en la pestaña «Dependencias» de un backend: qué frontends llaman a cada endpoint según su código.
 * Complementa al tráfico: un frontend no reporta llamadas, pero su código dice qué usa. No se pinta si nadie lo llama.
 */
import { useTranslation } from 'react-i18next';
import { fetchFrontConsumers } from '@/api/frontcalls.api';
import { MethodBadge } from '@/components/common/MethodBadge';
import { useHub } from '@/features/shell/HubContext';
import { useAsync } from '@/hooks/useAsync';
import { exactNumber } from '@/utils/format';
import { groupByBackendUnit } from '@/utils/frontCalls';
import './front-calls.css';

interface FrontConsumersPanelProps {
  slug: string;
  onOpenEndpoint: (service: string, endpointId: number) => void;
  onOpenService: (service: string) => void;
}

export function FrontConsumersPanel({ slug, onOpenEndpoint, onOpenService }: FrontConsumersPanelProps): React.ReactElement | null {
  const { t } = useTranslation();
  const { environment } = useHub();
  const doc = useAsync((signal) => fetchFrontConsumers(slug, environment, signal), [slug, environment]);
  const data = doc.data;
  if (!data || (data.endpoints.length === 0 && data.hidden_fronts === 0)) return null;
  const fronts = new Set(data.endpoints.flatMap((endpoint) => endpoint.fronts.map((front) => front.service)));
  const groups = groupByBackendUnit(data.endpoints);

  return (
    <section className="cp-card fc-panel fc-consumers" aria-label={t('FRONTCALLS.CONSUMERS_TITLE')} data-testid="front-consumers">
      <div className="fc-heading">
        <h2>{t('FRONTCALLS.CONSUMERS_TITLE')}</h2>
        <span className="fc-muted">
          {t('FRONTCALLS.CONSUMERS_HINT', { endpoints: exactNumber(data.endpoints.length), fronts: exactNumber(fronts.size) })}
        </span>
      </div>
      {data.hidden_fronts > 0 ? (
        <p className="fc-muted">{t('FRONTCALLS.CONSUMERS_HIDDEN', { count: data.hidden_fronts })}</p>
      ) : null}
      {groups.map((group) => (
        <details key={group.unit} className="fc-group" open={groups.length === 1}>
          <summary>
            <span className="cp-code fc-group-title">{group.unit || t('FRONTCALLS.UNKNOWN_MODULE')}</span>
            <span className="fc-muted">
              {t('FRONTCALLS.GROUP_SUMMARY', { count: group.endpoints.length, fronts: group.fronts.join(', ') })}
            </span>
          </summary>
          <div className="fc-table" role="table">
            <div className="fc-row fc-row--head fc-row--consumers" role="row">
              <span role="columnheader">{t('FRONTCALLS.COL.ENDPOINT')}</span>
              <span role="columnheader">{t('FRONTCALLS.COL.USED_BY')}</span>
            </div>
            {group.endpoints.map((endpoint) => {
              const endpointId = endpoint.endpoint_id;
              return (
                <div key={`${endpoint.method} ${endpoint.shape}`} role="row" className="fc-row fc-row--consumers">
                  <span role="cell" className="fc-call">
                    <MethodBadge method={endpoint.method} />
                    {endpointId !== null ? (
                      <button type="button" className="fc-link cp-code" onClick={() => onOpenEndpoint(slug, endpointId)}>
                        {endpoint.shape}
                      </button>
                    ) : (
                      <span className="cp-code">{endpoint.shape}</span>
                    )}
                    {endpoint.in_catalog ? null : (
                      <span className="cp-tag fc-tag--warning" title={t('FRONTCALLS.NOT_IN_CATALOG_HINT')}>
                        {t('FRONTCALLS.NOT_IN_CATALOG')}
                      </span>
                    )}
                  </span>
                  <span role="cell" className="fc-chips">
                    {endpoint.fronts.map((front) => (
                      <button
                        key={front.service}
                        type="button"
                        className="fc-chip"
                        title={front.units.join('\n')}
                        onClick={() => onOpenService(front.service)}
                      >
                        {front.service}
                        <span className="fc-chip-count">{t('FRONTCALLS.UNITS_COUNT', { count: front.units.length })}</span>
                      </button>
                    ))}
                  </span>
                </div>
              );
            })}
          </div>
        </details>
      ))}
    </section>
  );
}
