/** DUMB — de qué commit sale el grafo, sus totales, los ciclos y lo que el análisis no ve. */
import { useTranslation } from 'react-i18next';
import type { CodeGraph } from '@/types/codegraph';
import type { GraphTotals } from '@/utils/codeGraph';
import { exactNumber, formatDateTime } from '@/utils/format';
import { CycleChips } from './CycleChips';

interface CodeGraphSummaryProps {
  graph: CodeGraph;
  totals: GraphTotals;
  onSelectUnit: (unit: string) => void;
}

export function CodeGraphSummary({ graph, totals, onSelectUnit }: CodeGraphSummaryProps): React.ReactElement {
  const { t } = useTranslation();
  const optional: ReadonlyArray<[string, number | null]> = [
    ['CODEGRAPH.STAT.MIGRATIONS', totals.migrations],
    ['CODEGRAPH.STAT.HIDDEN', totals.hidden],
    ['CODEGRAPH.STAT.UNRESOLVED_HIDDEN', totals.unresolvedHidden],
    ['CODEGRAPH.STAT.DOMAIN_CYCLES', graph.domainCycles ? graph.domainCycles.length : null],
  ];
  // Un grafo v1 no calculaba migraciones, usos por texto ni papeles: esas cifras no salen (no son cero).
  const stats: ReadonlyArray<[string, number]> = [
    ['CODEGRAPH.STAT.UNITS', totals.units],
    ['CODEGRAPH.STAT.EDGES', totals.edges],
    ['CODEGRAPH.STAT.IMPORTS', totals.imports],
    ['CODEGRAPH.STAT.DEFERRED', totals.deferred],
    ['CODEGRAPH.STAT.RELATIONS', totals.relations],
    ...optional.filter((stat): stat is [string, number] => stat[1] !== null),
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
          <CycleChips cycles={graph.cycles} onSelectUnit={onSelectUnit} testId="code-cycles" />
        </div>
      ) : (
        <p className="cg-muted">{t('CODEGRAPH.NO_CYCLES')}</p>
      )}
      {graph.domainCycles && graph.cycles.length > 0 ? (
        <div>
          <h3 style={{ fontSize: 13, margin: '0 0 var(--cp-sp-2)' }}>{t('CODEGRAPH.DOMAIN_CYCLES_TITLE')}</h3>
          <p className="cg-muted" style={{ marginBottom: 'var(--cp-sp-2)' }}>{t('CODEGRAPH.DOMAIN_CYCLES_HELP')}</p>
          {graph.domainCycles.length > 0 ? (
            <CycleChips cycles={graph.domainCycles} onSelectUnit={onSelectUnit} testId="code-domain-cycles" />
          ) : (
            <p className="cg-muted">{t('CODEGRAPH.NO_DOMAIN_CYCLES')}</p>
          )}
        </div>
      ) : null}
      <p className="cg-muted">{t(graph.domainCycles ? 'CODEGRAPH.LIMITS_V2' : 'CODEGRAPH.LIMITS')}</p>
    </section>
  );
}
