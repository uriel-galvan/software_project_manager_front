/** DUMB — los pasos del flujo como lista numerada con sangría por profundidad; el elegido se abre en su lugar. */
import { useTranslation } from 'react-i18next';
import type { FlowDetail, FlowStep } from '@/types/codeFlow';
import { StepBadges } from './StepBadges';
import { StepDetail } from './StepDetail';

interface StepListProps {
  flow: FlowDetail;
  selected: number | null;
  onSelect: (index: number | null) => void;
  onCopy: (step: FlowStep) => void;
  onOpenSymbol: (step: FlowStep) => void;
}

export function StepList({ flow, selected, onSelect, onCopy, onOpenSymbol }: StepListProps): React.ReactElement {
  const { t } = useTranslation();
  return (
    <ol className="cg-steps" aria-label={t('UX.FLOW_STEPS_ARIA')} data-testid="flow-steps">
      {flow.steps.map((step) => {
        const isOpen = step.index === selected;
        return (
          <li key={step.index} className={`cg-step${isOpen ? ' is-open' : ''}`} style={{ '--cg-depth': step.depth } as React.CSSProperties}>
            <button type="button" className="cg-step-head" aria-expanded={isOpen} id={`flow-step-${step.index}`}
              onClick={() => onSelect(isOpen ? null : step.index)}>
              <span className="cg-step-n">{step.index + 1}</span>
              <span className="cg-step-main">
                <span className="cp-code cg-step-name">{step.qualname}</span>
                <span className="cg-muted cg-step-where">{step.module}</span>
                {step.doc ? <span className="cg-muted">{step.doc}</span> : null}
              </span>
              <StepBadges step={step} />
            </button>
            {isOpen ? <StepDetail step={step} flow={flow} onCopy={onCopy} onOpenSymbol={onOpenSymbol} /> : null}
          </li>
        );
      })}
    </ol>
  );
}
