/** DUMB — qué puede hacer cada nivel de acceso; cada uno incluye al anterior. */
import { useTranslation } from 'react-i18next';
import type { PersonLevel } from '@/types/access';

const LEVELS: readonly PersonLevel[] = ['read', 'write', 'manage'];

export function LevelsHelp(): React.ReactElement {
  const { t } = useTranslation();
  return (
    <dl className="hub-levels-help">
      {LEVELS.map((level) => (
        <div key={level}>
          <dt>{t(`ACCESS.LEVEL.${level}`)}</dt>
          <dd>{t(`UX.PPL_LEVEL_${level.toUpperCase()}`)}</dd>
        </div>
      ))}
    </dl>
  );
}
