/** DUMB — cada llamada del código: método, ruta, a qué endpoint casó y dónde está en el código. */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MethodBadge } from '@/components/common/MethodBadge';
import type { FrontCall, FrontCallTarget } from '@/types/frontcalls';
import { exactNumber } from '@/utils/format';
import { shortUnit, type CallFilter } from '@/utils/frontCalls';

const PAGE = 200;

interface FrontCallListProps {
  calls: readonly FrontCall[];
  roots: readonly string[];
  filter: CallFilter;
  filters: readonly CallFilter[];
  scope: string | null;
  includeRetired: boolean;
  onFilter: (filter: CallFilter) => void;
  onToggleRetired: (value: boolean) => void;
  onOpenEndpoint: (service: string, endpointId: number) => void;
}

export function FrontCallList(props: FrontCallListProps): React.ReactElement {
  const { t } = useTranslation();
  const [limit, setLimit] = useState(PAGE);
  const shown = props.calls.slice(0, limit);

  return (
    <section className="cp-card fc-panel" aria-label={t('FRONTCALLS.CALLS_TITLE')}>
      <div className="fc-heading">
        <h2>{props.scope ? t('FRONTCALLS.CALLS_TITLE_SCOPED', { unit: props.scope }) : t('FRONTCALLS.CALLS_TITLE')}</h2>
        <label className="fc-toggle">
          <input type="checkbox" checked={props.includeRetired} onChange={(e) => props.onToggleRetired(e.target.checked)} />
          {t('FRONTCALLS.SHOW_RETIRED')}
        </label>
      </div>
      <div className="fc-filters" role="group" aria-label={t('FRONTCALLS.FILTER_LABEL')}>
        {props.filters.map((filter) => (
          <button
            key={filter}
            type="button"
            className="fc-filter"
            aria-pressed={props.filter === filter}
            onClick={() => { setLimit(PAGE); props.onFilter(filter); }}
          >
            {t(`FRONTCALLS.FILTER.${filter.toUpperCase()}`)}
          </button>
        ))}
      </div>
      {props.calls.length === 0 ? (
        <p className="fc-muted">{t('FRONTCALLS.CALLS_EMPTY')}</p>
      ) : (
        <div className="fc-table" role="table">
          <div className="fc-row fc-row--head fc-row--calls" role="row">
            <span role="columnheader">{t('FRONTCALLS.COL.CALL')}</span>
            <span role="columnheader">{t('FRONTCALLS.COL.TARGET')}</span>
            <span role="columnheader">{t('FRONTCALLS.COL.WHERE')}</span>
          </div>
          {shown.map((call) => (
            <div key={call.id} role="row" className={`fc-row fc-row--calls${call.retired_at ? ' fc-row--retired' : ''}`}>
              <span role="cell" className="fc-call">
                <MethodBadge method={call.method} />
                {call.url ? (
                  <span className="cp-code fc-url" title={call.host ? `${call.host}${call.url}` : call.url}>{call.url}</span>
                ) : (
                  <span className="fc-muted" title={call.expression}>
                    {t('FRONTCALLS.UNRESOLVED_URL')} <code className="cp-code">{call.expression}</code>
                  </span>
                )}
                {call.retired_at ? <span className="cp-tag">{t('FRONTCALLS.RETIRED_TAG')}</span> : null}
              </span>
              <span role="cell">
                {call.target ? (
                  <CallTarget target={call.target} onOpenEndpoint={props.onOpenEndpoint} />
                ) : call.url ? (
                  <span className="fc-muted">{t('FRONTCALLS.NO_MATCH')}</span>
                ) : null}
              </span>
              <span role="cell" className="fc-where">
                <span className="cp-code" title={call.file}>{call.file.split('/').pop()}:{call.line}</span>
                <span className="fc-muted">
                  {shortUnit(call.unit, props.roots)}
                  {call.occurrences > 1 ? ` · ${t('FRONTCALLS.OCCURRENCES', { count: call.occurrences })}` : ''}
                </span>
              </span>
            </div>
          ))}
        </div>
      )}
      {props.calls.length > limit ? (
        <button type="button" className="fc-link" onClick={() => setLimit(limit + PAGE)}>
          {t('FRONTCALLS.SHOW_MORE', { shown: exactNumber(limit), total: exactNumber(props.calls.length) })}
        </button>
      ) : null}
    </section>
  );
}

function CallTarget({ target, onOpenEndpoint }: {
  target: FrontCallTarget;
  onOpenEndpoint: (service: string, endpointId: number) => void;
}): React.ReactElement {
  const { t } = useTranslation();
  const label = `${target.service} ${target.method} ${target.shape}`;
  const endpointId = target.endpoint_id;
  const mode = target.match_mode.toUpperCase();
  return (
    <span className="fc-target">
      {endpointId !== null ? (
        <button type="button" className="fc-link cp-code" onClick={() => onOpenEndpoint(target.service, endpointId)}>
          {label}
        </button>
      ) : (
        <span className="cp-code">{label}</span>
      )}
      {target.in_catalog ? null : (
        <span className="cp-tag fc-tag--warning" title={t('FRONTCALLS.NOT_IN_CATALOG_HINT')}>
          {t('FRONTCALLS.NOT_IN_CATALOG')}
        </span>
      )}
      {target.match_mode !== 'shape' ? (
        <span className="fc-muted" title={t(`FRONTCALLS.MATCH.${mode}_HINT`)}>{t(`FRONTCALLS.MATCH.${mode}`)}</span>
      ) : null}
    </span>
  );
}
