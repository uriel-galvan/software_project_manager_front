/** DUMB — el «?» junto a un término técnico: abre su entrada en Ayuda y glosario. */
import { useTranslation } from 'react-i18next';
import { routeToHash } from '@/hooks/useHashRoute';
import type { Environment } from '@/types/api';
import { glossaryKey, type GlossaryTerm } from './glossary';

interface HelpHintProps {
  term: GlossaryTerm;
  env: Environment;
}

export function HelpHint({ term, env }: HelpHintProps): React.ReactElement {
  const { t } = useTranslation();
  return (
    <a
      className="hub-help-hint"
      href={`#${routeToHash({ screen: 'help', env, search: `term=${term}` })}`}
      aria-label={t('UX.HELP_HINT', { term: t(`${glossaryKey(term)}_TITLE`) })}
      title={t('UX.HELP_HINT', { term: t(`${glossaryKey(term)}_TITLE`) })}
      onClick={(event) => event.stopPropagation()}
    >
      ?
    </a>
  );
}
