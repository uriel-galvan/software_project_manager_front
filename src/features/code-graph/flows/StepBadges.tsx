/** DUMB — las marcas de un paso: su papel, si entra a otro módulo y los modelos que lee o escribe. */
import { useTranslation } from 'react-i18next';
import type { FlowStep } from '@/types/codeFlow';

export function StepBadges({ step }: { step: FlowStep }): React.ReactElement {
  const { t } = useTranslation();
  return (
    <span className="cg-step-badges">
      <span className={`cg-chip cg-role cg-role--${step.role}`}>{t(`UX.FLOW_ROLE_${step.role}`)}</span>
      {step.crossesModule ? <span className="cg-chip cg-chip--cycle" title={step.module}>{t('UX.FLOW_CROSSES', { module: step.module })}</span> : null}
      {step.accesses.map((access) => (
        <span key={`${access.op}:${access.model}`} className={`cg-chip cg-access cg-access--${access.op}`}
          title={t('UX.FLOW_ACCESS_TITLE_ONE', { model: access.model, line: access.line })}>
          {t(access.op === 'write' ? 'UX.FLOW_WRITES' : 'UX.FLOW_READS', { what: access.table ?? access.model })}
        </span>
      ))}
      {step.cut ? <span className="cg-chip cg-chip--hidden">{t('UX.FLOW_CUT_BADGE')}</span> : null}
    </span>
  );
}
