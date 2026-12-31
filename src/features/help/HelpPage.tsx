/** SMART — Ayuda y glosario: el glosario del negocio (texto + significado) y las palabras del hub. Los «?» abren su entrada. */
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { routeToHash } from '@/hooks/useHashRoute';
import { useRouteQuery } from '@/hooks/useRouteQuery';
import { isHubAdmin } from '@/utils/permissions';
import { BusinessGlossary } from './BusinessGlossary';
import { GLOSSARY_TERMS } from './glossary';
import { HubTerms } from './HubTerms';
import { useEnvironment, useMe } from '@/stores/hubSelectors';

type Tab = 'biz' | 'hub';
const WAIT_MS = 300;

export function HelpPage(): React.ReactElement {
  const { t } = useTranslation();
  const environment = useEnvironment();
  const me = useMe();
  const [route, patch] = useRouteQuery();
  const term = route.get('term');
  const tab: Tab = term || route.get('tab') === 'hub' ? 'hub' : 'biz';
  const [search, setSearch] = useState<string>(route.get('q') ?? '');
  const [query, setQuery] = useState<string>(search.trim());
  const [count, setCount] = useState<number>(0);
  const onCount = useCallback((total: number) => setCount(total), []);
  useEffect(() => {
    const timer = window.setTimeout(() => { setQuery(search.trim()); patch({ q: search.trim() || undefined }); }, WAIT_MS);
    return () => window.clearTimeout(timer);
  }, [search, patch]);

  return (
    <section className="hub-page gl-page">
      <div className="gl-head">
        <div className="hub-page-heading">
          <h1>{t('UX.HELP')}</h1>
          <p className="hub-muted">{t('UX.GLOSSARY_SUBTITLE')}</p>
        </div>
        <div className="gl-tabs" role="group" aria-label={t('UX.GLOSSARY_TABS')}>
          <button type="button" aria-pressed={tab === 'biz'} onClick={() => patch({ tab: undefined, term: undefined })}>{t('UX.GLOSSARY_TAB_BIZ', { count })}</button>
          <button type="button" aria-pressed={tab === 'hub'} onClick={() => patch({ tab: 'hub' })}>{t('UX.GLOSSARY_TAB_HUB', { count: GLOSSARY_TERMS.length })}</button>
        </div>
      </div>
      <input type="search" className="gl-search" aria-label={t('UX.HELP_SEARCH')} placeholder={t('UX.GLOSSARY_SEARCH_PLACEHOLDER')}
        value={search} onChange={(event) => setSearch(event.target.value)} />
      {isHubAdmin(me) ? (
        <p className="gl-admin">
          <a href={`#${routeToHash({ screen: 'states', env: environment })}`}>{t('UX.HELP_STATES')}</a>
          <a href={`#${routeToHash({ screen: 'system', env: environment })}`}>{t('UX.HELP_STYLE')}</a>
        </p>
      ) : null}
      {tab === 'biz' ? <BusinessGlossary query={query} onCount={onCount} /> : <HubTerms needle={search.trim().toLowerCase()} target={term} />}
    </section>
  );
}
