/** DUMB — un grupo de endpoints de la cobertura (sin documentar, por validar o documentados). */
import { useTranslation } from 'react-i18next';
import { MethodBadge } from '@/components/common/MethodBadge';
import type { DocStatusRow } from '@/types/api';
import { rowReason } from './coverageRows';

export type CoverageTone = 'bad' | 'warn' | 'ok';

interface CoverageGroupProps {
  title: string;
  hint: string;
  tone: CoverageTone;
  rows: DocStatusRow[];
  /** Total real del grupo; mayor que `rows` cuando el servidor recortó la lista. */
  total: number;
  emptyText: string;
  onOpenEndpoint: (id: number) => void;
}

export function CoverageGroup(props: CoverageGroupProps): React.ReactElement {
  const { t } = useTranslation();
  const headingId = `cov-${props.tone}`;
  return (
    <section className={`cp-card svc-card cov-group cov-group--${props.tone}`} aria-labelledby={headingId}>
      <header className="svc-card-head">
        <h2 id={headingId}>{props.title} <span className="cp-code svc-tab-count">{props.total}</span></h2>
      </header>
      <p className="hub-muted cov-hint">{props.hint}</p>
      {props.rows.length === 0 ? <p className="hub-muted">{props.emptyText}</p> : (
        <ul className="cov-list">
          {props.rows.map((row) => {
            const reason = rowReason(row);
            return (
              <li key={row.id}>
                <button type="button" className="cov-row" onClick={() => props.onOpenEndpoint(row.id)}>
                  <MethodBadge method={row.method} />
                  <span className="cp-code cov-path">{row.path}</span>
                  <span className="cov-summary hub-muted">{row.summary}</span>
                  {reason ? <span className="cp-chip cov-reason">{t(reason.key, reason.values)}</span> : null}
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {props.total > props.rows.length ? (
        <p className="hub-muted">{t('UX.COV_TRUNCATED', { shown: props.rows.length, total: props.total })}</p>
      ) : null}
    </section>
  );
}
