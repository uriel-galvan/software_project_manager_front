/** DUMB — cabecera del endpoint: ruta, qué hace, de quién es, cuánto se usa y las tres secciones. */
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/common/Icon';
import { MethodBadge } from '@/components/common/MethodBadge';
import { ServiceRef } from '@/components/common/ServiceRef';
import { isDocumented, useEndpointMarks } from '@/hooks/useEndpointMarks';
import { compactNumber, exactNumber, percentage } from '@/utils/format';
import { plainText } from '@/utils/endpointDoc';
import type { EndpointDetail } from '@/types/api';
import type { EndpointSection } from '@/types/ui';
import './endpoint-detail.css';

export interface EndpointStats {
  consumers: number;
  /** Destinos a los que llama; la pestaña cuenta las dos direcciones. */
  outgoing: number;
  calls: number;
  errorRate: number;
}

interface EndpointHeaderProps {
  endpoint: EndpointDetail;
  stats: EndpointStats;
  serviceName: string;
  windowDays: number;
  section: EndpointSection;
  isPathCopied: boolean;
  hasConsumerData?: boolean;
  onSectionChange: (section: EndpointSection) => void;
  onCopyPath: () => void;
  onOpenService: () => void;
}

export function EndpointHeader(props: EndpointHeaderProps): React.ReactElement {
  const { t } = useTranslation();
  const buildMarks = useEndpointMarks();
  const hasData = props.hasConsumerData !== false;

  const marks = buildMarks({
    endpoint: props.endpoint,
    consumers: hasData ? props.stats.consumers : null,
    calls: hasData ? props.stats.calls : null,
  });
  const summary = plainText(props.endpoint.regd3_summary ?? '');

  const sections: { key: EndpointSection; label: string; badge: string }[] = [
    { key: 'doc', label: t('ENDPOINT.SECTION_DOC'), badge: isDocumented(props.endpoint) ? '' : t('ENDPOINT.BADGE_MISSING') },
    { key: 'contract', label: t('ENDPOINT.SECTION_CONTRACT'), badge: '' },
    { key: 'deps', label: t('ENDPOINT.SECTION_DEPS'), badge: hasData ? String(props.stats.consumers + props.stats.outgoing) : '—' },
  ];

  return (
    <header className="epd-header">
      <div className="hub-endpoint-title epd-title">
        <MethodBadge method={props.endpoint.regd3_method} size="md" />
        <span className="cp-code epd-path">{props.endpoint.regd3_path_template}</span>
        <button type="button" className="cp-btn cp-btn--ghost" onClick={props.onCopyPath}>
          <Icon name={props.isPathCopied ? 'check' : 'content_copy'} size={16} />
          {t('UX.EPD_COPY_ROUTE')}
        </button>
        <div className="epd-stats" role="group" aria-label={t('UX.EPD_USAGE')}>
          <Stat
            label={t('UX.API_WINDOW')}
            value={hasData ? compactNumber(props.stats.calls) : '—'}
            note={t('UX.EPD_PERIOD', { days: props.windowDays })}
            title={t('COMMON.CALLS_EXACT', { count: exactNumber(props.stats.calls) })}
          />
          <Stat
            label={t('UX.EPD_WITH_ERROR')}
            value={hasData ? percentage(props.stats.errorRate) : '—'}
            tone={props.stats.errorRate > 0.01 ? 'var(--cp-error)' : undefined}
          />
          <Stat label={t('ENDPOINT.CONSUMERS')} value={hasData ? String(props.stats.consumers) : '—'} />
        </div>
      </div>

      {summary ? <p className="epd-summary">{summary}</p> : null}

      <div className="epd-chips">
        <ServiceRef slug={props.endpoint.service} name={props.serviceName} size={18} onClick={props.onOpenService} />
        {props.endpoint.regd3_owner_team ? <span className="cp-tag">{props.endpoint.regd3_owner_team}</span> : null}
        {props.endpoint.regd3_tags.map((tag) => (
          <span key={tag} className="cp-tag">{t('UX.EPD_GROUP', { tag })}</span>
        ))}
        {marks.map((mark) => (
          <span key={mark.id} className="cp-tag" title={mark.tip} style={{ background: mark.bg, color: mark.fg, fontWeight: 600 }}>
            {mark.label}
          </span>
        ))}
      </div>

      <nav className="epd-tabs" aria-label={t('UX.EPD_SECTIONS')}>
        {sections.map((section) => (
          <button
            key={section.key}
            type="button"
            className="epd-tab"
            onClick={() => props.onSectionChange(section.key)}
            aria-current={props.section === section.key ? 'page' : undefined}
          >
            {section.label}
            {section.badge ? <span className="cp-code hub-muted">{section.badge}</span> : null}
          </button>
        ))}
      </nav>
    </header>
  );
}

interface StatProps {
  label: string;
  value: string;
  note?: string;
  title?: string;
  tone?: string;
}

function Stat({ label, value, note, title, tone }: StatProps): React.ReactElement {
  return (
    <div className="epd-stat">
      <div className="epd-stat-label">{label}</div>
      <div className="epd-stat-value" title={title} style={tone ? { color: tone } : undefined}>{value}</div>
      {note ? <div className="epd-stat-note">{note}</div> : null}
    </div>
  );
}
