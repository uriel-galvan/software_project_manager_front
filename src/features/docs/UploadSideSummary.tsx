/** DUMB — «Así va {servicio}»: cuánto está documentado el servicio que se va a entregar. */
import { useTranslation } from 'react-i18next';
import { ProgressRow } from '@/components/common/ProgressRow';
import type { DocServiceStatus } from '@/types/api';

interface UploadSideSummaryProps {
  serviceName: string;
  status: DocServiceStatus | null;
  onOpenCoverage: () => void;
}

export function UploadSideSummary({ serviceName, status, onOpenCoverage }: UploadSideSummaryProps): React.ReactElement {
  const { t } = useTranslation();
  const rows: { label: string; value: number; isWarning?: boolean }[] = status ? [
    { label: t('UX.UPLOAD_SIDE_PENDING'), value: status.pending },
    { label: t('UX.UPLOAD_SIDE_REVIEW'), value: status.pending_analysis, isWarning: status.pending_analysis > 0 },
    { label: t('UX.UPLOAD_SIDE_UNVERIFIED'), value: status.unverified },
  ] : [];
  return (
    <aside className="cp-card hub-upload-side" aria-label={t('UX.UPLOAD_SIDE_TITLE', { name: serviceName })}>
      <h2>{t('UX.UPLOAD_SIDE_TITLE', { name: serviceName })}</h2>
      {status ? (
        <>
          <ProgressRow label={t('UX.UPLOAD_SIDE_DOCUMENTED')} value={status.documented_pct} />
          <ProgressRow label={t('UX.UPLOAD_SIDE_VALIDATED')} value={status.current_pct} color="var(--cp-success)" />
          <dl className="hub-upload-side-facts">
            {rows.map((row) => (
              <div key={row.label}>
                <dt>{row.label}</dt>
                <dd style={row.isWarning ? { color: 'var(--cp-warning-fg)' } : undefined}>{row.value}</dd>
              </div>
            ))}
          </dl>
        </>
      ) : (
        <p className="hub-muted">{t('UX.UPLOAD_SIDE_NONE')}</p>
      )}
      <button type="button" className="hub-link-button" onClick={onOpenCoverage}>{t('UX.UPLOAD_SIDE_OPEN')}</button>
    </aside>
  );
}
