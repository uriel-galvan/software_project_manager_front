import { useTranslation } from 'react-i18next';
import { ErrorBreakdown } from '@/components/common/ErrorBreakdown';
import { MethodBadge } from '@/components/common/MethodBadge';
import { TelemetryDetail } from './TelemetryDetail';
import { dropLabel, verdictTone } from '@/utils/diagnostics';
import { exactNumber } from '@/utils/format';
import type { HttpMethod } from '@/types/api';
import type { ContinuityReport } from '@/types/diagnostics';

interface ContinuitySectionProps {
  report: ContinuityReport;
  onOpenService: (service: string) => void;
}

/** Por agregados: B recibe tráfico y dejó de llamar a quien siempre llama tras recibirlo. */
export function ContinuitySection({ report, onOpenService }: ContinuitySectionProps): React.ReactElement {
  const { t } = useTranslation();

  return (
    <details className="dg-section" open={report.items.length > 0}>
      <summary>
        <span>{t('DIAGNOSTICS.CONTINUITY_TITLE')}</span>
        <span className={`dg-badge${report.summary.broken > 0 ? ' dg-badge--danger' : ''}`}>
          {t('DIAGNOSTICS.CONTINUITY_COUNT', { broken: report.summary.broken, watched: report.watched_continuations })}
        </span>
        {report.summary.inconclusive > 0 ? (
          <span className="dg-badge">{t('DIAGNOSTICS.INCONCLUSIVE', { count: report.summary.inconclusive })}</span>
        ) : null}
      </summary>
      <p className="dg-muted">{t('DIAGNOSTICS.CONTINUITY_HINT', { min: report.min_calls })}</p>
      {report.hidden > 0 ? <p className="dg-muted">{t('DIAGNOSTICS.HIDDEN', { count: report.hidden })}</p> : null}

      {report.items.map((item) => (
        <div key={`${item.at.endpoint}-${item.expected_next.host}-${item.expected_next.path}`} className="dg-item">
          <div className="dg-line">
            <span className={`dg-badge${verdictTone(item.verdict) === 'danger' ? ' dg-badge--danger' : ''}`}>
              {t(`DIAGNOSTICS.VERDICT_${item.verdict.toUpperCase()}`)}
            </span>
            <span className="cp-code">{item.at.endpoint}</span>
            <span aria-hidden="true">→</span>
            {item.expected_next.service ? (
              <button type="button" className="dg-link" onClick={() => onOpenService(item.expected_next.service ?? '')}>
                {item.expected_next.service}
              </button>
            ) : (
              <span className="cp-tag">{item.expected_next.host}</span>
            )}
            <MethodBadge method={item.expected_next.method as HttpMethod} />
            <span className="cp-code">{item.expected_next.path}</span>
            <span className="dg-badge dg-badge--danger" style={{ marginLeft: 'auto' }}>{dropLabel(item.drop)}</span>
          </div>
          <div className="dg-sub">
            <span>
              {t('DIAGNOSTICS.RATIO', {
                before: item.baseline.ratio,
                after: item.recent.ratio,
                inbound: exactNumber(item.recent.inbound),
                outbound: exactNumber(item.recent.outbound),
              })}
            </span>
            {item.last_outbound_day ? <span>{t('DIAGNOSTICS.LAST_OUTBOUND', { day: item.last_outbound_day })}</span> : null}
            {item.reporting && !item.reporting.reliable ? <span>{t('DIAGNOSTICS.NOT_RELIABLE')}</span> : null}
          </div>
          <div className="dg-sub"><TelemetryDetail reporting={item.reporting} /></div>
          {item.callers.filter((c) => c.errors > 0).map((caller) => (
            <div key={caller.service ?? 'unattributed'} className="dg-sub">
              <span>{t('DIAGNOSTICS.CALLER_ERRORS', { service: caller.service ?? '—', errors: exactNumber(caller.errors) })}</span>
              <ErrorBreakdown codes={caller.error_codes} types={{}} />
            </div>
          ))}
        </div>
      ))}
    </details>
  );
}
