/** DUMB — lo que hay cuando el hub no tiene el índice del código: por qué falta y las ubicaciones que guardó el grafo. */
import { useTranslation } from 'react-i18next';
import type { EdgeDetail } from '@/types/codeEdgeDetail';
import { groupSamples } from '@/utils/codeEdgeDetail';

const REASON_KEYS = {
  not_published: 'UX.EDGE_NO_DETAIL_NOT_PUBLISHED',
  stale: 'UX.EDGE_NO_DETAIL_STALE',
  old_graph: 'UX.EDGE_NO_DETAIL_OLD_GRAPH',
} as const;

export function EdgeFallback({ detail }: { detail: EdgeDetail }): React.ReactElement {
  const { t } = useTranslation();
  const reason = detail.detail.reason ?? 'not_published';
  const groups = groupSamples(detail.samples);
  const missing = detail.samplesOmitted ?? 0;
  return (
    <section className="cp-card cg-panel" aria-label={t('UX.EDGE_SITES_TITLE')} data-testid="edge-fallback">
      <h3>{t('UX.EDGE_SITES_TITLE')}</h3>
      <p className="cg-notice" role="note" data-testid="edge-fallback-reason">
        {t(REASON_KEYS[reason], { commit: (detail.detail.commit ?? '').slice(0, 12) })}
      </p>
      {groups.length === 0 ? (
        <p className="cg-muted">{t('UX.EDGE_NO_SAMPLES')}</p>
      ) : (
        <ul className="cg-samples cp-code">
          {groups.map((group) => (
            <li key={group.file}>
              {group.file}
              {group.lines.length > 0 ? <span className="cg-muted"> — {t('UX.EDGE_SAMPLES_LINES', { lines: group.lines.join(', ') })}</span> : null}
            </li>
          ))}
        </ul>
      )}
      {missing > 0 ? <p className="cg-muted">{t('UX.EDGE_SAMPLES_OMITTED', { count: missing })}</p> : null}
    </section>
  );
}
