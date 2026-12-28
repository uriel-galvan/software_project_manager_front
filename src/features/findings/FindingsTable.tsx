/** DUMB — la tabla de hallazgos. Solo pinta y avisa; llamar al hub y decidir permisos es del padre. */
import { useTranslation } from 'react-i18next';
import { ServiceRef } from '@/components/common/ServiceRef';
import { routeToHash } from '@/hooks/useHashRoute';
import { nextStatuses, refRoute } from '@/utils/findings';
import { formatDate, formatDateTime } from '@/utils/format';
import type { Environment } from '@/types/api';
import type { Finding, FindingStatus } from '@/types/findings';

export const FINDINGS_COLUMNS = '150px 110px minmax(200px, 1fr) 170px 130px 90px 100px 200px';

const STATUS_COLOR: Record<FindingStatus, string> = {
  open: 'var(--cp-warning)',
  addressed: 'var(--cp-success)',
  dismissed: 'var(--cp-text-muted)',
};

interface FindingsTableProps {
  findings: readonly Finding[];
  env: Environment;
  /** Si quien mira puede cambiar el estado de ese hallazgo (lo decide el padre con `me`). */
  canChange: (finding: Finding) => boolean;
  /** Hallazgo con un cambio en vuelo: sus botones se apagan. */
  busyId: number | null;
  onChangeStatus: (finding: Finding, status: FindingStatus) => void;
}

export function FindingsTable({
  findings,
  env,
  canChange,
  busyId,
  onChangeStatus,
}: FindingsTableProps): React.ReactElement {
  const { t } = useTranslation();
  return (
    <>
      <div className="cp-thead" style={{ gridTemplateColumns: FINDINGS_COLUMNS, gap: 'var(--cp-sp-3)' }}>
        <span>{t('FINDINGS.COL_SERVICE')}</span>
        <span>{t('FINDINGS.COL_KIND')}</span>
        <span>{t('FINDINGS.COL_TEXT')}</span>
        <span>{t('FINDINGS.COL_REF')}</span>
        <span>{t('FINDINGS.COL_REPORTER')}</span>
        <span>{t('FINDINGS.COL_DATE')}</span>
        <span>{t('FINDINGS.COL_STATUS')}</span>
        <span />
      </div>
      {findings.map((finding) => {
        const target = refRoute(finding.ref, finding.service, env);
        return (
          <div
            key={finding.id}
            className="cp-trow"
            style={{
              gridTemplateColumns: FINDINGS_COLUMNS,
              gap: 'var(--cp-sp-3)',
              fontSize: 12,
              alignItems: 'start',
              opacity: finding.status === 'open' ? 1 : 0.7,
            }}
          >
            <span style={{ minWidth: 0 }}>
              {finding.service ? (
                <a href={`#${routeToHash({ screen: 'service', env, slug: finding.service })}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                  <ServiceRef slug={finding.service} name={finding.service_name ?? finding.service} />
                </a>
              ) : (
                <span style={{ color: 'var(--cp-text-secondary)' }}>{t('FINDINGS.NO_SERVICE')}</span>
              )}
            </span>
            <span>
              <span className="cp-tag">{t(`FINDINGS.KIND.${finding.kind}`, { defaultValue: finding.kind })}</span>
            </span>
            <span style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
              {finding.text}
              {finding.location ? (
                <span className="cp-code" style={{ display: 'block', color: 'var(--cp-text-secondary)', marginTop: 2 }}>
                  {finding.location}
                </span>
              ) : null}
            </span>
            <span className="cp-code" style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
              {finding.ref && target ? (
                <a href={`#${routeToHash(target)}`}>{finding.ref}</a>
              ) : (
                finding.ref || '—'
              )}
            </span>
            <span style={{ minWidth: 0, overflowWrap: 'anywhere', color: 'var(--cp-text-secondary)' }}>
              {finding.reporter || '—'}
              <span style={{ display: 'block', fontSize: 'var(--cp-fs-small)' }}>{t(`FINDINGS.ORIGIN.${finding.origin}`)}</span>
            </span>
            <span style={{ color: 'var(--cp-text-secondary)' }} title={formatDateTime(finding.updated_at)}>
              {formatDate(finding.created_at)}
            </span>
            <span style={{ fontWeight: 600, color: STATUS_COLOR[finding.status] }}>
              {t(`FINDINGS.STATUS.${finding.status}`)}
            </span>
            <span style={{ display: 'flex', gap: 'var(--cp-sp-2)', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
              {canChange(finding)
                ? nextStatuses(finding.status).map((status) => (
                    <button
                      key={status}
                      type="button"
                      className={status === 'addressed' ? 'cp-btn cp-btn--primary' : 'cp-btn cp-btn--ghost'}
                      disabled={busyId === finding.id}
                      onClick={() => onChangeStatus(finding, status)}
                    >
                      {t(`FINDINGS.ACTION.${status}`)}
                    </button>
                  ))
                : null}
            </span>
          </div>
        );
      })}
    </>
  );
}
