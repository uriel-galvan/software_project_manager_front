/** DUMB — de qué commit salen las llamadas, cuántas casaron y qué no puede ver el análisis. */
import { useTranslation } from 'react-i18next';
import type { FrontCallsDocument } from '@/types/frontcalls';
import { exactNumber, formatDateTime } from '@/utils/format';
import { percent } from '@/utils/frontCalls';

export function FrontCallsSummary({ doc }: { doc: FrontCallsDocument }): React.ReactElement {
  const { t } = useTranslation();
  const backends = new Set(doc.units.flatMap((unit) => Object.keys(unit.backends)));
  const stats: ReadonlyArray<[string, string]> = [
    ['FRONTCALLS.STAT.CALLS', exactNumber(doc.summary.calls)],
    ['FRONTCALLS.STAT.MATCHED', `${percent(doc.summary.matched, doc.summary.calls)} %`],
    ['FRONTCALLS.STAT.BACKENDS', exactNumber(backends.size)],
    ['FRONTCALLS.STAT.UNITS', exactNumber(doc.units.length)],
    ['FRONTCALLS.STAT.NOT_IN_CATALOG', exactNumber(doc.summary.not_in_catalog)],
    ['FRONTCALLS.STAT.UNRESOLVED', exactNumber(doc.summary.unresolved)],
    ['FRONTCALLS.STAT.ROUTES', exactNumber(doc.routes.length)],
  ];

  return (
    <section className="cp-card fc-panel" aria-label={t('FRONTCALLS.SUMMARY_TITLE')}>
      <div className="fc-heading">
        <h2>{t('FRONTCALLS.SUMMARY_TITLE')}</h2>
        <span className="fc-muted">
          {t('FRONTCALLS.SOURCE', {
            framework: t(`FRONTCALLS.FRAMEWORK.${doc.framework || 'UNKNOWN'}`),
            commit: doc.commit.slice(0, 12),
            date: formatDateTime(doc.received_at),
          })}
        </span>
      </div>
      <ul className="fc-stats">
        {stats.map(([key, value]) => (
          <li key={key} className="fc-stat">
            <strong>{value}</strong>
            <span>{t(key)}</span>
          </li>
        ))}
      </ul>
      <p className="fc-muted">{t('FRONTCALLS.STATIC_NOTE')}</p>
    </section>
  );
}
