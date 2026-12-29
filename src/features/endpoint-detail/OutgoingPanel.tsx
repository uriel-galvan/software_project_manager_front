import { useTranslation } from 'react-i18next';
import { CallVolume } from '@/components/common/CallVolume';
import { ErrorBreakdown } from '@/components/common/ErrorBreakdown';
import { MethodBadge } from '@/components/common/MethodBadge';
import { ServiceRef } from '@/components/common/ServiceRef';
import { useHealthCopy } from '@/features/health/useHealthCopy';
import { formatDate, percentage } from '@/utils/format';
import type { OutgoingCall } from '@/types/api';

interface OutgoingPanelProps {
  calls: OutgoingCall[];
  isLoading: boolean;
  hiddenTargets: number;
  serviceName: (slug: string) => string;
  onOpenEndpoint: (service: string, endpointId: number) => void;
}

/**
 * La otra mitad de `ConsumersPanel`: a quién llama este endpoint.
 *
 * Un servicio que solo consume a otros tiene cero consumidores en todos sus
 * endpoints; sin este panel su ficha no dice de quién depende. Los destinos sin
 * dueño en el hub (un host externo como Keycloak) salen con su host, sin enlace.
 */
export function OutgoingPanel(props: OutgoingPanelProps): React.ReactElement {
  const { t } = useTranslation();
  const copy = useHealthCopy();

  return (
    <div className="cp-card">
      <div className="cp-card-head">
        <span
          style={{
            width: 5,
            height: 5,
            borderRadius: '50%',
            background: 'var(--cp-text-secondary)',
          }}
        />
        <span style={{ fontSize: 13, fontWeight: 600 }}>{t('ENDPOINT.OUTGOING')}</span>
        <span style={{ fontSize: 'var(--cp-fs-small)', color: 'var(--cp-text-secondary)' }}>
          {t('ENDPOINT.OUTGOING_HINT')}
        </span>
        <span
          className="cp-code"
          style={{ marginLeft: 'auto', color: 'var(--cp-text-secondary)' }}
        >
          {t('ENDPOINT.TARGETS', { count: props.calls.length })}
        </span>
      </div>

      {props.calls.length === 0 ? (
        <div
          style={{
            padding: '20px var(--cp-sp-4)',
            fontSize: 12,
            color: 'var(--cp-text-secondary)',
          }}
        >
          {props.isLoading ? t('ENDPOINT.OUTGOING_LOADING') : t('ENDPOINT.NO_OUTGOING_OBSERVED')}
        </div>
      ) : (
        props.calls.map((call) => {
          const isStale = call.calls_window === 0;
          const errorRate = call.calls_total > 0 ? call.errors / call.calls_total : 0;
          const target = call.target_service;
          const endpointId = call.target_endpoint;
          const pathLabel = (
            <span className="cp-code cp-ellipsis" style={{ fontSize: 12 }}>
              {call.path}
            </span>
          );

          return (
            <div
              key={`${target ?? call.target_host}-${call.method}-${call.path}`}
              style={{
                padding: '10px var(--cp-sp-4)',
                borderBottom: '1px solid var(--cp-border-subtle)',
                opacity: isStale ? 0.6 : 1,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--cp-sp-3)' }}>
                {target ? (
                  <ServiceRef slug={target} name={props.serviceName(target)} size={14} />
                ) : (
                  <span
                    className="cp-tag"
                    title={t('ENDPOINT.EXTERNAL_HOST_HINT')}
                    style={{ flex: '0 0 auto' }}
                  >
                    {call.target_host}
                  </span>
                )}
                <span style={{ color: 'var(--cp-text-muted)' }}>·</span>
                <MethodBadge method={call.method} />
                {target && endpointId !== null ? (
                  <a
                    href="#"
                    className="cp-ellipsis"
                    style={{ color: 'var(--cp-primary-500)', minWidth: 0 }}
                    onClick={(event) => {
                      event.preventDefault();
                      props.onOpenEndpoint(target, endpointId);
                    }}
                  >
                    {pathLabel}
                  </a>
                ) : (
                  pathLabel
                )}
                {isStale ? (
                  <span className="cp-tag" title={t('ENDPOINT.LEGEND_STALE')} style={{ flex: '0 0 auto' }}>
                    {t('ENDPOINT.LEGEND_STALE')}
                  </span>
                ) : null}
                <span style={{ marginLeft: 'auto', flex: '0 0 auto' }}>
                  <CallVolume value={call.calls_window} bold />
                </span>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 'var(--cp-sp-4)',
                  marginTop: 5,
                  paddingLeft: 22,
                  fontSize: 'var(--cp-fs-small)',
                  color: 'var(--cp-text-secondary)',
                }}
              >
                <span>
                  {t('ENDPOINT.LAST_SEEN', {
                    value: `${formatDate(call.last_seen)} · ${copy.relative(call.last_seen)}`,
                  })}
                </span>
                {call.errors > 0 ? (
                  <span>{t('ENDPOINT.ERROR_RATE', { value: percentage(errorRate) })}</span>
                ) : null}
                <ErrorBreakdown codes={call.error_codes} types={call.error_types} />
                {call.last_error_at ? (
                  <span>
                    {t('ENDPOINT.LAST_ERROR', { value: copy.relative(call.last_error_at) })}
                  </span>
                ) : null}
                <span className="cp-code">{call.call_site || t('ENDPOINT.CALL_SITE_NONE')}</span>
              </div>
            </div>
          );
        })
      )}

      {props.hiddenTargets > 0 ? (
        <div style={{ padding: '8px var(--cp-sp-4)', fontSize: 'var(--cp-fs-small)', color: 'var(--cp-text-secondary)' }}>
          {t('ENDPOINT.HIDDEN_TARGETS', { count: props.hiddenTargets })}
        </div>
      ) : null}
    </div>
  );
}
