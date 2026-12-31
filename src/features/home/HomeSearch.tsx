/** SMART — buscador central de Inicio: el mismo motor que Ctrl+K, con resultados en la propia página. */
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/common/Icon';
import { SearchResultGroups } from '@/features/search/SearchResultGroups';
import { useSearch, type SearchScope } from '@/features/search/useSearch';
import { useEnvironment, useHubView } from '@/stores/hubSelectors';

const SCOPES: readonly { value: SearchScope; labelKey: string }[] = [
  { value: 'all', labelKey: 'UX.HOME_SCOPE_ALL' },
  { value: 'services', labelKey: 'UX.HOME_SCOPE_SERVICES' },
  { value: 'endpoints', labelKey: 'UX.HOME_SCOPE_ENDPOINTS' },
  { value: 'guides', labelKey: 'UX.HOME_SCOPE_GUIDES' },
];

interface HomeSearchProps {
  endpointTotal: number;
  onOpenService: (slug: string) => void;
  onOpenEndpoint: (slug: string, endpointId: number) => void;
  onOpenGuide: (slug: string, guideSlug: string) => void;
}

export function HomeSearch({ endpointTotal, onOpenService, onOpenEndpoint, onOpenGuide }: HomeSearchProps): React.ReactElement {
  const { t, i18n } = useTranslation();
  const environment = useEnvironment();
  const { rows } = useHubView();
  const inputId = useId();
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<SearchScope>('all');
  const search = useSearch(query, { environment: environment, rows: rows, scope, limit: 6 });
  const number = new Intl.NumberFormat(i18n.language);
  return (
    <section className="hub-home-card hub-home-search" aria-labelledby={`${inputId}-title`}>
      <h1 id={`${inputId}-title`}>{t('UX.HOME_QUESTION')}</h1>
      <p>{t('UX.HOME_SUBTITLE', { services: number.format(rows.length), endpoints: number.format(endpointTotal), env: environment })}</p>
      <div className="hub-home-field">
        <Icon name="search" size={20} color="var(--cp-primary-500)" />
        <label htmlFor={inputId} className="hub-sr-only">{t('UX.HOME_SEARCH_LABEL')}</label>
        <input id={inputId} className="hub-home-input" type="search" value={query} maxLength={300}
          placeholder={t('UX.HOME_SEARCH_PLACEHOLDER')} onChange={(event) => setQuery(event.target.value)} />
        <kbd className="hub-kbd">{t('SEARCH.SHORTCUT')}</kbd>
      </div>
      <div className="hub-home-scope" role="group" aria-label={t('UX.HOME_SCOPE')}>
        <span>{t('UX.HOME_SCOPE')}</span>
        {SCOPES.map((option) => (
          <button key={option.value} type="button" className="cp-chip" aria-pressed={scope === option.value}
            onClick={() => setScope(option.value)}>{t(option.labelKey)}</button>
        ))}
      </div>
      {query.trim() ? (
        <div className="hub-home-results" aria-busy={search.isLoading} aria-live="polite">
          <SearchResultGroups search={search} scope={scope} onOpenService={onOpenService} onOpenEndpoint={onOpenEndpoint} onOpenGuide={onOpenGuide} />
        </div>
      ) : null}
    </section>
  );
}
