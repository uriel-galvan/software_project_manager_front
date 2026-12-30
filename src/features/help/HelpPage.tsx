/** SMART — Ayuda y glosario: qué significa cada palabra que usa el hub. Los «?» de las pantallas abren su entrada. */
import { useEffect, useRef, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { useHub } from '@/features/shell/HubContext';
import { routeToHash } from '@/hooks/useHashRoute';
import { useRouteQuery } from '@/hooks/useRouteQuery';
import { isHubAdmin } from '@/utils/permissions';
import { BusinessGlossary } from './BusinessGlossary';
import { GLOSSARY_TERMS, glossaryKey, isGlossaryTerm } from './glossary';

export function HelpPage(): React.ReactElement {
  const { t } = useTranslation();
  const hub = useHub();
  const [query] = useRouteQuery();
  const target = query.get('term');
  const [search, setSearch] = useState<string>('');
  const targetRef = useRef<HTMLElement | null>(null);
  const needle = search.trim().toLowerCase();
  const entries = GLOSSARY_TERMS.filter((term) => {
    if (!needle) return true;
    const key = glossaryKey(term);
    return `${t(`${key}_TITLE`)} ${t(`${key}_BODY`, { defaultValue: '' }).replace(/<[^>]+>/g, '')}`.toLowerCase().includes(needle);
  });

  useEffect(() => {
    targetRef.current?.scrollIntoView({ block: 'center' });
  }, [target]);

  return (
    <section className="hub-page">
      <div className="hub-page-heading">
        <h1>{t('UX.HELP')}</h1>
        <p className="hub-muted">{t('UX.HELP_INTRO')}</p>
      </div>
      <div className="hub-help-bar">
        <input type="search" className="cp-input" aria-label={t('UX.HELP_SEARCH')} placeholder={t('UX.HELP_SEARCH')} value={search} onChange={(event) => setSearch(event.target.value)} />
        {isHubAdmin(hub.me) ? (
          <>
            <a href={`#${routeToHash({ screen: 'states', env: hub.environment })}`}>{t('UX.HELP_STATES')}</a>
            <a href={`#${routeToHash({ screen: 'system', env: hub.environment })}`}>{t('UX.HELP_STYLE')}</a>
          </>
        ) : null}
      </div>
      <h2 className="hub-help-section">{t('UX.GLOSSARY_HUB_TITLE')}</h2>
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
      <BusinessGlossary needle={needle} />
    </section>
  );
}
