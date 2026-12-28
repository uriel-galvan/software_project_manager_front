/** DUMB — «De dónde sale este dato»: cuándo se vio el endpoint y, plegados, sus identificadores técnicos. */
import { useTranslation } from 'react-i18next';
import { useHealthCopy } from '@/features/health/useHealthCopy';
import { isDocumented } from '@/hooks/useEndpointMarks';
import { formatDate } from '@/utils/format';
import type { EndpointDetail } from '@/types/api';

interface EndpointSourceProps {
  endpoint: EndpointDetail;
}

export function EndpointSource({ endpoint }: EndpointSourceProps): React.ReactElement {
  const { t } = useTranslation();
  const copy = useHealthCopy();
  const documented = isDocumented(endpoint);
  const facts: { label: string; value: string; tone?: string }[] = [
    {
      label: t('ENDPOINT.PROV_DOC'),
      value: t(documented ? 'ENDPOINT.PROV_DOC_PRESENT' : 'ENDPOINT.PROV_DOC_ABSENT'),
      tone: documented ? 'var(--cp-success-fg)' : 'var(--cp-warning-fg)',
    },
    { label: t('UX.EPD_FIRST_SEEN'), value: formatDate(endpoint.regd3_first_seen) },
    {
      label: t('UX.EPD_LAST_SEEN'),
      value: copy.relative(endpoint.regd3_last_seen),
      tone: endpoint.regd3_retired_at ? 'var(--cp-error)' : undefined,
    },
    { label: t('UX.SVC_ENVIRONMENT'), value: endpoint.regd3_environment },
  ];
  const ids: { label: string; value: string }[] = [
    { label: t('ENDPOINT.PROV_OPERATION_ID'), value: endpoint.regd3_operation_id },
    { label: t('ENDPOINT.PROV_SHAPE'), value: endpoint.regd3_shape },
    { label: t('ENDPOINT.PROV_INBOUND'), value: endpoint.regd3_inbound_label },
  ];
  return (
    <section className="cp-card epd-source" aria-label={t('UX.EPD_SOURCE')}>
      <h2>{t('UX.EPD_SOURCE')}</h2>
      <dl className="epd-facts">
        {facts.map((fact) => (
          <div key={fact.label}>
            <dt>{fact.label}</dt>
            <dd style={fact.tone ? { color: fact.tone, fontWeight: 600 } : undefined}>{fact.value}</dd>
          </div>
        ))}
      </dl>
      <details className="epd-details">
        <summary>{t('UX.EPD_IDS')}</summary>
        <dl className="epd-facts">
          {ids.map((item) => (
            <div key={item.label}>
              <dt>{item.label}</dt>
              <dd className="cp-code">{item.value || '—'}</dd>
            </div>
          ))}
        </dl>
      </details>
    </section>
  );
}
