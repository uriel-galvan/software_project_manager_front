/** DUMB — «Palabras del hub»: lo que significa cada palabra de las pantallas; la entrada de `?term=` se resalta. */
import { useEffect, useRef } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { GLOSSARY_TERMS, glossaryKey, isGlossaryTerm } from './glossary';

interface HubTermsProps {
  needle: string;
  target: string | null;
}

export function HubTerms({ needle, target }: HubTermsProps): React.ReactElement {
  const { t } = useTranslation();
  const targetRef = useRef<HTMLElement | null>(null);
  const entries = GLOSSARY_TERMS.filter((term) => {
    if (!needle) return true;
    const key = glossaryKey(term);
    return `${t(`${key}_TITLE`)} ${t(`${key}_BODY`, { defaultValue: '' }).replace(/<[^>]+>/g, '')}`.toLowerCase().includes(needle);
  });
  useEffect(() => { targetRef.current?.scrollIntoView({ block: 'center' }); }, [target]);
  return (
    <>
      {entries.length === 0 ? <p className="hub-muted">{t('UX.HELP_EMPTY')}</p> : null}
      <div className="hub-help-grid">
        {entries.map((term) => {
          const key = glossaryKey(term);
          const isTarget = isGlossaryTerm(target) && target === term;
          return (
            <article key={term} id={`term-${term}`} ref={isTarget ? targetRef : undefined} className={`cp-card hub-help-card${isTarget ? ' hub-help-card--target' : ''}`}>
              <h2>{t(`${key}_TITLE`)}</h2>
              <p><Trans i18nKey={`${key}_BODY`} components={{ strong: <strong /> }} /></p>
            </article>
          );
        })}
      </div>
    </>
  );
}
