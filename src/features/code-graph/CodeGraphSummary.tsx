/** DUMB — de qué commit sale el grafo, sus totales, los ciclos y lo que el análisis no ve. */
import { useTranslation } from 'react-i18next';
import type { CodeGraph } from '@/types/codegraph';
import type { GraphTotals } from '@/utils/codeGraph';
import { exactNumber, formatDateTime } from '@/utils/format';

interface CodeGraphSummaryProps {
  graph: CodeGraph;
  totals: GraphTotals;
  onSelectUnit: (unit: string) => void;
}

export function CodeGraphSummary({ graph, totals, onSelectUnit }: CodeGraphSummaryProps): React.ReactElement {
  const { t } = useTranslation();
  const stats: ReadonlyArray<[string, number]> = [
    ['CODEGRAPH.STAT.UNITS', totals.units],
    ['CODEGRAPH.STAT.EDGES', totals.edges],
    ['CODEGRAPH.STAT.IMPORTS', totals.imports],
    ['CODEGRAPH.STAT.DEFERRED', totals.deferred],
    ['CODEGRAPH.STAT.RELATIONS', totals.relations],
    ['CODEGRAPH.STAT.CYCLES', graph.cycles.length],
    ['CODEGRAPH.STAT.ISOLATED', totals.isolated],
  ];

  return (
    <section className="cp-card cg-panel" aria-label={t('CODEGRAPH.SUMMARY_TITLE')}>
      <div className="cg-heading">
        <h2>{t('CODEGRAPH.SUMMARY_TITLE')}</h2>
        <span className="cg-muted">
          {t('CODEGRAPH.SOURCE', { commit: graph.commit.slice(0, 12), date: formatDateTime(graph.receivedAt) })}
        </span>
      </div>
      <ul className="cg-stats">
        {stats.map(([key, value]) => (
          <li key={key} className="cg-stat">
            <strong>{exactNumber(value)}</strong>
            <span>{t(key)}</span>
          </li>
        ))}
      </ul>
      {graph.isComplete ? null : <p className="cg-notice" role="note">{t('CODEGRAPH.INCOMPLETE')}</p>}
      {graph.cycles.length > 0 ? (
        <div>
          <h3 style={{ fontSize: 13, margin: '0 0 var(--cp-sp-2)' }}>{t('CODEGRAPH.CYCLES_TITLE')}</h3>
          <p className="cg-muted" style={{ marginBottom: 'var(--cp-sp-2)' }}>{t('CODEGRAPH.CYCLES_HELP')}</p>
          <ul className="cg-cycles">
            {graph.cycles.map((members, position) => (
              <li key={members.join('|')} className="cg-chip cg-chip--cycle">
                <span>{t('CODEGRAPH.CYCLE_N', { n: position + 1 })}</span>
                {members.map((member, index) => (
                  <span key={member}>
                    {index > 0 ? <span className="cg-arrow"> ⇄ </span> : null}
                    <button type="button" className="cg-link cp-code" onClick={() => onSelectUnit(member)}>
                      {member}
                    </button>
                  </span>
                ))}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="cg-muted">{t('CODEGRAPH.NO_CYCLES')}</p>
      )}
      <p className="cg-muted">{t('CODEGRAPH.LIMITS')}</p>
    </section>
  );
}
