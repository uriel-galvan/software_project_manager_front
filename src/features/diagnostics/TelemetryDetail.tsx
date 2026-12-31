import { useTranslation } from 'react-i18next';
import { useHealthCopy } from '@/features/health/useHealthCopy';
import { exactNumber, formatDateTime, percentage } from '@/utils/format';
import type { ClientReporting, ErrorTelemetry } from '@/types/diagnostics';

interface TelemetryDetailProps {
  /** Los datos de la llamada (solo errores); en cortes llega vacío y basta el reporte. */
  telemetry?: ErrorTelemetry | undefined;
  reporting?: ClientReporting | null | undefined;
}

/** DUMB — lo que mide el cliente instalado; si el servicio aún no lo tiene, solo lo dice y no estorba. */
export function TelemetryDetail({ telemetry, reporting }: TelemetryDetailProps): React.ReactElement {
  const { t } = useTranslation();
  const copy = useHealthCopy();
  const report = reporting ?? telemetry?.reporting ?? null;
  const hasCall = telemetry !== undefined && (telemetry.avg_ms != null || telemetry.max_ms != null);
  const isEmpty = !hasCall && report === null;

  return (
    <details className="dg-more">
      <summary>{t('DIAGNOSTICS.TELEMETRY_TITLE')}</summary>
      {isEmpty ? <p className="dg-muted">{t('DIAGNOSTICS.TELEMETRY_NONE')}</p> : null}
      <ul className="dg-telemetry">
        {hasCall ? (
          <li>{t('DIAGNOSTICS.TELEMETRY_LATENCY', { avg: telemetry?.avg_ms ?? '—', max: telemetry?.max_ms ?? '—' })}</li>
        ) : null}
        {telemetry?.first_seen ? (
          <li>{t('DIAGNOSTICS.TELEMETRY_SEEN', { first: formatDateTime(telemetry.first_seen), last: formatDateTime(telemetry.last_seen) })}</li>
        ) : null}
        {telemetry?.sample_rate != null ? <li>{t('DIAGNOSTICS.TELEMETRY_SAMPLE', { rate: percentage(telemetry.sample_rate) })}</li> : null}
        {telemetry?.match_mode ? <li>{t('DIAGNOSTICS.TELEMETRY_MATCH', { mode: telemetry.match_mode })}</li> : null}
        {report ? (
          <>
            <li>{t('DIAGNOSTICS.TELEMETRY_BATCHES', { batches: exactNumber(report.batches_24h), instances: exactNumber(report.instances_24h ?? 0) })}</li>
            {report.last_batch_at ? <li>{t('DIAGNOSTICS.TELEMETRY_LAST_BATCH', { when: copy.relative(report.last_batch_at) })}</li> : null}
            {report.calls_24h ? <li>{t('DIAGNOSTICS.TELEMETRY_CALLS_24H', { count: exactNumber(report.calls_24h) })}</li> : null}
            {report.dropped_24h ? <li>{t('DIAGNOSTICS.TELEMETRY_DROPPED', { count: exactNumber(report.dropped_24h) })}</li> : null}
            {!report.reliable ? <li>{t('DIAGNOSTICS.TELEMETRY_UNRELIABLE')}</li> : null}
          </>
        ) : null}
      </ul>
    </details>
  );
}
