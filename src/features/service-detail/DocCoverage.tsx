/** DUMB — «Qué tan documentado está»: dos barras y el aviso de notas que pueden estar viejas. */
import { useTranslation } from 'react-i18next';
import { formatPct } from '@/utils/docs';
import type { DocServiceStatus } from '@/types/api';

interface DocCoverageProps {
  status: DocServiceStatus | null;
  isLoading: boolean;
  /** Quien puede documentar este servicio ve el enlace a la cobertura completa. */
  canDocument: boolean;
  onOpenCoverage: () => void;
  onReviewNotes: () => void;
}

interface BarProps {
  label: string;
  value: number;
}

function Bar({ label, value }: BarProps): React.ReactElement {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div className="svc-progress-row">
      <div className="svc-progress-label"><span>{label}</span><strong>{formatPct(value)}</strong></div>
      <div className="svc-progress" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)}>
        <span style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function DocCoverage(props: DocCoverageProps): React.ReactElement {
  const { t } = useTranslation();
  const status = props.status;
  return (
    <section className="cp-card svc-card" aria-label={t('UX.SVC_COVERAGE')}>
      <header className="svc-card-head">
        <h2>{t('UX.SVC_COVERAGE')}</h2>
        {props.canDocument ? (
          <button type="button" className="hub-link-button" onClick={props.onOpenCoverage}>{t('UX.SVC_COVERAGE_OPEN')}</button>
        ) : null}
      </header>
      {props.isLoading ? <p className="hub-muted">{t('UX.SVC_COVERAGE_LOADING')}</p> : null}
      {!props.isLoading && !status ? <p className="hub-muted">{t('UX.SVC_COVERAGE_UNKNOWN')}</p> : null}
      {status ? (
        <>
          <Bar label={t('UX.SVC_COVERAGE_DOCUMENTED')} value={status.documented_pct} />
          <Bar label={t('UX.SVC_COVERAGE_VALIDATED')} value={status.current_pct} />
          {status.pending_analysis > 0 ? (
            <div className="cp-banner cp-banner--warning svc-stale-note">
              <span>{t('UX.SVC_STALE_NOTES', { count: status.pending_analysis })}</span>
              <button type="button" className="hub-link-button" onClick={props.onReviewNotes}>{t('UX.SVC_STALE_REVIEW')}</button>
            </div>
          ) : null}
        </>
      ) : null}
    </section>
  );
}
