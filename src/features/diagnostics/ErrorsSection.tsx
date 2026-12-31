import { useTranslation } from 'react-i18next';
import { ErrorBreakdown } from '@/components/common/ErrorBreakdown';
import { MethodBadge } from '@/components/common/MethodBadge';
import { useHealthCopy } from '@/features/health/useHealthCopy';
import { exactNumber, percentage } from '@/utils/format';
import { TelemetryDetail } from './TelemetryDetail';
import { sortedCounts } from '@/utils/diagnostics';
import type { HttpMethod } from '@/types/api';
import type { ErrorsReport } from '@/types/diagnostics';

interface ErrorsSectionProps {
  report: ErrorsReport;
  onOpenService: (service: string) => void;
}

export function ErrorsSection({ report, onOpenService }: ErrorsSectionProps): React.ReactElement {
  const { t } = useTranslation();
  const copy = useHealthCopy();
  const { summary } = report;

  return (
    <details className="dg-section" open={summary.errors > 0}>
      <summary>
        <span>{t('DIAGNOSTICS.ERRORS_TITLE')}</span>
        <span className={`dg-badge${summary.errors > 0 ? ' dg-badge--danger' : ''}`}>
          {t('DIAGNOSTICS.ERRORS_COUNT', { errors: exactNumber(summary.errors), calls: exactNumber(summary.calls) })}
        </span>
        <ErrorBreakdown codes={summary.by_code} types={summary.by_type} />
      </summary>

      {summary.errors === 0 ? <p className="dg-muted">{t('DIAGNOSTICS.ERRORS_NONE')}</p> : null}
      {summary.errors_without_breakdown > 0 ? (
        <p className="dg-muted">{t('DIAGNOSTICS.NO_BREAKDOWN', { count: exactNumber(summary.errors_without_breakdown) })}</p>
      ) : null}
      {sortedCounts(summary.by_counterpart).length > 0 ? (
        <p className="dg-muted">
          {t('DIAGNOSTICS.BY_COUNTERPART')}{' '}
          {sortedCounts(summary.by_counterpart).map(([name, count]) => `${name} ×${count}`).join(' · ')}
        </p>
      ) : null}
      {report.hidden > 0 ? <p className="dg-muted">{t('DIAGNOSTICS.HIDDEN', { count: report.hidden })}</p> : null}

      {report.items.map((item) => {
        const counterpart = item.direction === 'saliente' ? item.target.service : item.source.service;
        return (
          <div key={`${item.direction}-${item.source.operation}-${item.target.method}-${item.target.host}-${item.target.path}`} className="dg-item">
            <div className="dg-line">
              <span className="cp-tag">{t(`DIAGNOSTICS.DIRECTION_${item.direction.toUpperCase()}`)}</span>
              <span className="cp-code">{item.source.operation}</span>
              <span aria-hidden="true">→</span>
              {item.target.service ? (
                <button type="button" className="dg-link" onClick={() => onOpenService(item.target.service ?? '')}>
                  {item.target.service}
                </button>
              ) : (
                <span className="cp-tag" title={t('ENDPOINT.EXTERNAL_HOST_HINT')}>{item.target.host}</span>
              )}
              <MethodBadge method={item.target.method as HttpMethod} />
              <span className="cp-code">{item.target.path}</span>
              <span className="dg-badge dg-badge--danger" style={{ marginLeft: 'auto' }}>
                {exactNumber(item.errors)} / {exactNumber(item.calls)}
                {item.error_rate !== null ? ` · ${percentage(item.error_rate)}` : ''}
              </span>
            </div>
            <div className="dg-sub">
              <ErrorBreakdown codes={item.error_codes} types={item.error_types} />
              {item.last_error_at ? <span>{t('ENDPOINT.LAST_ERROR', { value: copy.relative(item.last_error_at) })}</span> : null}
              {counterpart && item.direction === 'entrante' ? (
                <button type="button" className="dg-link" onClick={() => onOpenService(counterpart)}>{counterpart}</button>
              ) : null}
              <span className="cp-code">{item.source.call_site || t('ENDPOINT.CALL_SITE_NONE')}</span>
            </div>
            <div className="dg-sub"><TelemetryDetail telemetry={item.telemetry} /></div>
          </div>
        );
      })}
      {report.truncated ? <p className="dg-muted">{t('DIAGNOSTICS.TRUNCATED', { shown: report.items.length, total: report.total_items })}</p> : null}
    </details>
  );
}
