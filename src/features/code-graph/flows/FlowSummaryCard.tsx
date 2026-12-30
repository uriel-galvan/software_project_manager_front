/** DUMB — el resumen del flujo: pasos, módulos que toca, cruces, lo que lee y escribe, y lo que el análisis no pudo seguir. */
import { useTranslation } from 'react-i18next';
import { FLOW_ROLES, type FlowDetail, type FlowTouch } from '@/types/codeFlow';

function touches(list: readonly FlowTouch[], none: string): React.ReactNode {
  if (list.length === 0) return <span className="cg-muted">{none}</span>;
  return (
    <ul className="cg-call-list">
      {list.map((touch) => (
        <li key={`${touch.model}:${touch.table ?? ''}`}>
          <span className="cp-code">{touch.table ?? touch.model}</span>
          {touch.table && touch.table !== touch.model ? <span className="cg-muted">{touch.model}</span> : null}
        </li>
      ))}
    </ul>
  );
}

export function FlowSummaryCard({ flow, onSelect }: { flow: FlowDetail; onSelect: (index: number) => void }): React.ReactElement {
  const { t } = useTranslation();
  const { summary } = flow;
  return (
    <aside className="cp-card cg-panel cg-flow-summary" aria-label={t('UX.FLOW_SUMMARY_TITLE')} data-testid="flow-summary">
      <h3>{t('UX.FLOW_SUMMARY_TITLE')}</h3>
      <dl className="cg-flow-facts">
        <div><dt>{t('UX.FLOW_SUMMARY_STEPS')}</dt><dd>{summary.steps}</dd></div>
        <div><dt>{t('UX.FLOW_SUMMARY_DEPTH')}</dt><dd>{summary.depth}</dd></div>
        <div><dt>{t('UX.FLOW_SUMMARY_CROSSINGS')}</dt><dd>{summary.crossings}</dd></div>
      </dl>
      <h4>{t('UX.FLOW_SUMMARY_MODULES')} <span className="cg-muted">({summary.modules.length})</span></h4>
      <ul className="cg-call-list">{summary.modules.map((module) => <li key={module} className="cp-code">{module}</li>)}</ul>
      <h4>{t('UX.FLOW_SUMMARY_READS')}</h4>
      {touches(summary.reads, t('UX.FLOW_SUMMARY_NONE'))}
      <h4>{t('UX.FLOW_SUMMARY_WRITES')}</h4>
      {touches(summary.writes, t('UX.FLOW_SUMMARY_NONE'))}
      <h4>{t('UX.FLOW_SUMMARY_ROLES')}</h4>
      <p className="cg-muted">{FLOW_ROLES.filter((role) => summary.roles[role] > 0).map((role) => `${t(`UX.FLOW_ROLE_${role}`)} ${summary.roles[role]}`).join(' · ')}</p>
      {summary.cuts.length > 0 ? (
        <>
          <h4>{t('UX.FLOW_SUMMARY_CUTS')}</h4>
          <ul className="cg-call-list" data-testid="flow-cuts">
            {summary.cuts.map((cut) => (
              <li key={cut.index}>
                <button type="button" className="cg-link" onClick={() => onSelect(cut.index)}>
                  {t('UX.FLOW_SUMMARY_CUT_ITEM', { n: cut.index + 1 })}
                </button>
                {' '}<span className="cg-muted cp-code">{cut.file}:{cut.line}</span>
              </li>
            ))}
          </ul>
        </>
      ) : null}
      <p className="cg-muted">{t('UX.FLOW_SUMMARY_UNRESOLVED', { count: summary.unresolvedCalls })}</p>
    </aside>
  );
}
