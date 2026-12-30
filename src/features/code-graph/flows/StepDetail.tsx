/** DUMB — un paso abierto: dónde está, desde dónde lo llaman, su fragmento, los modelos que toca y por qué el flujo se corta ahí. */
import { useTranslation } from 'react-i18next';
import type { FlowDetail, FlowStep } from '@/types/codeFlow';
import { CodeBlock } from '../modules/CodeBlock';

interface StepDetailProps {
  step: FlowStep;
  flow: FlowDetail;
  onCopy: (step: FlowStep) => void;
  onOpenSymbol: (step: FlowStep) => void;
}

export function StepDetail({ step, flow, onCopy, onOpenSymbol }: StepDetailProps): React.ReactElement {
  const { t } = useTranslation();
  const where = step.line === null ? step.file : `${step.file}:${step.line}–${step.endLine ?? step.line}`;
  return (
    <div className="cg-step-detail" data-testid="step-detail">
      <p className="cp-code cg-sig">{step.signature || step.qualname}</p>
      <p className="cg-muted cp-code">{where}</p>
      {step.callFile && step.callLine ? (
        <p className="cg-muted">{t('UX.FLOW_CALLED_FROM', { where: `${step.callFile}:${step.callLine}`, count: step.callCount ?? 1 })}</p>
      ) : null}
      {step.repeats > 0 ? <p className="cg-muted">{t('UX.FLOW_REPEATS', { count: step.repeats })}</p> : null}
      {step.accesses.length > 0 ? (
        <ul className="cg-call-list" aria-label={t('UX.FLOW_ACCESS_TITLE')}>
          {step.accesses.map((access) => (
            <li key={`${access.op}:${access.model}`}>
              <span className={`cg-chip cg-access cg-access--${access.op}`}>{t(access.op === 'write' ? 'UX.FLOW_WRITES_SHORT' : 'UX.FLOW_READS_SHORT')}</span>
              <span className="cp-code">{access.model}</span>
              <span className="cg-muted">{access.table ? `${t('UX.FLOW_TABLE')} ${access.table}` : t('UX.FLOW_NO_TABLE')}</span>
              <span className="cg-muted cp-code">{access.callFile}:{access.line} · {t('UX.MOD_SYM_TIMES', { count: access.count })}</span>
            </li>
          ))}
        </ul>
      ) : null}
      {step.snippet && step.line !== null ? (
        <>
          <CodeBlock code={step.snippet} firstLine={step.line} onCopy={() => onCopy(step)} />
          {step.truncated ? <p className="cg-muted">{t('UX.MOD_SYM_TRUNCATED', { end: step.endLine ?? step.line, file: step.file })}</p> : null}
        </>
      ) : <p className="cg-notice" role="note">{t('UX.MOD_SYM_NO_CODE')}</p>}
      {step.unresolved !== null && step.unresolved > 0 ? <p className="cg-muted">{t('UX.FLOW_STEP_UNRESOLVED', { count: step.unresolved })}</p> : null}
      {step.cut ? (
        <p className="cg-notice" role="note" data-testid="step-cut">
          {t(step.cut.reason === 'depth' ? 'UX.FLOW_CUT_DEPTH' : 'UX.FLOW_CUT_STEPS', {
            more: step.cut.more, max: step.cut.reason === 'depth' ? flow.maxDepth : flow.maxSteps, where: `${step.cut.file}:${step.cut.line}`,
          })}
        </p>
      ) : null}
      <button type="button" className="cp-btn cp-btn--ghost" onClick={() => onOpenSymbol(step)}>{t('UX.FLOW_VIEW_IN_MODULES')}</button>
    </div>
  );
}
