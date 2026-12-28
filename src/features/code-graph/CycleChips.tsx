/** DUMB — una lista de ciclos: cada uno con sus módulos, que se pueden elegir. */
import { useTranslation } from 'react-i18next';

interface CycleChipsProps {
  cycles: string[][];
  onSelectUnit: (unit: string) => void;
  testId: string;
}

export function CycleChips({ cycles, onSelectUnit, testId }: CycleChipsProps): React.ReactElement {
  const { t } = useTranslation();
  return (
    <ul className="cg-cycles" data-testid={testId}>
      {cycles.map((members, position) => (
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
  );
}
