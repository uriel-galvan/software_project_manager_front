/** DUMB — filtros del catálogo de endpoints: texto, grupo, orden, verbo y tres casillas. */
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/common/Icon';
import { methodTokens } from '@/utils/tokens';
import type { HttpMethod } from '@/types/api';
import type { EndpointFilters, EndpointSortKey } from '@/types/ui';

const METHODS: readonly HttpMethod[] = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];

const SORT_OPTIONS: readonly { key: EndpointSortKey; labelKey: string }[] = [
  { key: 'consumers', labelKey: 'UX.EP_SORT_CONSUMERS' },
  { key: 'calls', labelKey: 'UX.EP_SORT_CALLS' },
  { key: 'outgoing', labelKey: 'UX.EP_SORT_OUTGOING' },
  { key: 'path', labelKey: 'UX.EP_SORT_PATH' },
];

const TOGGLES: readonly { key: 'onlyUndocumented' | 'onlyDeprecated' | 'includeRetired'; labelKey: string }[] = [
  { key: 'onlyUndocumented', labelKey: 'UX.SUMMARY_MISSING' },
  { key: 'onlyDeprecated', labelKey: 'ENDPOINTS.ONLY_DEPRECATED' },
  { key: 'includeRetired', labelKey: 'ENDPOINTS.INCLUDE_RETIRED' },
];

interface EndpointFiltersBarProps {
  filters: EndpointFilters;
  methodCounts: Record<string, number>;
  tags: string[];
  sortKey: EndpointSortKey;
  onSortChange: (key: EndpointSortKey) => void;
  onChange: (filters: EndpointFilters) => void;
}

export function EndpointFiltersBar(props: EndpointFiltersBarProps): React.ReactElement {
  const { t } = useTranslation();
  const { filters, onChange } = props;
  const allCount = Object.values(props.methodCounts).reduce((sum, count) => sum + count, 0);

  const toggleMethod = (method: HttpMethod): void => {
    const isOn = filters.methods.includes(method);
    onChange({ ...filters, methods: isOn ? filters.methods.filter((item) => item !== method) : [...filters.methods, method] });
  };

  return (
    <div className="cp-card svc-filters">
      <div className="svc-filters-row">
        <label className="svc-filters-search">
          <span className="svc-visually-hidden">{t('UX.EP_SEARCH_PLACEHOLDER')}</span>
          <Icon name="search" size={18} color="var(--cp-text-muted)" />
          <input
            className="cp-input"
            type="search"
            value={filters.query}
            placeholder={t('UX.EP_SEARCH_PLACEHOLDER')}
            onChange={(event) => onChange({ ...filters, query: event.target.value })}
          />
        </label>
        <label className="hub-catalog-select">
          {t('UX.EP_GROUP')}
          <select className="cp-select" value={filters.tag} onChange={(event) => onChange({ ...filters, tag: event.target.value })}>
            <option value="">{t('UX.EP_GROUP_ALL')}</option>
            {props.tags.map((tag) => <option key={tag} value={tag}>{tag}</option>)}
          </select>
        </label>
        <label className="hub-catalog-select">
          {t('UX.EP_SORT')}
          <select className="cp-select" value={props.sortKey} onChange={(event) => {
            const next = SORT_OPTIONS.find((option) => option.key === event.target.value);
            if (next) props.onSortChange(next.key);
          }}>
            {SORT_OPTIONS.map((option) => <option key={option.key} value={option.key}>{t(option.labelKey)}</option>)}
          </select>
        </label>
      </div>

      <div className="svc-filters-row">
        <div className="svc-filters-types" role="group" aria-label={t('UX.EP_TYPE')}>
          <span className="hub-muted">{t('UX.EP_TYPE')}</span>
          <button type="button" className="cp-chip" aria-pressed={filters.methods.length === 0} onClick={() => onChange({ ...filters, methods: [] })}>
            {t('UX.EP_TYPE_ALL')} <span className="cp-code">{allCount}</span>
          </button>
          {METHODS.map((method) => {
            const isOn = filters.methods.includes(method);
            const { fg, bg } = methodTokens(method);
            return (
              <button
                key={method}
                type="button"
                className="cp-chip cp-code"
                aria-pressed={isOn}
                onClick={() => toggleMethod(method)}
                style={{ fontWeight: 600, background: isOn ? bg : 'transparent', color: isOn ? fg : 'var(--cp-text-secondary)', borderColor: isOn ? fg : 'var(--cp-border)' }}
              >
                {method} <span style={{ fontWeight: 400 }}>{props.methodCounts[method] ?? 0}</span>
              </button>
            );
          })}
        </div>
        <div className="svc-filters-checks">
          {TOGGLES.map((toggle) => (
            <label key={toggle.key}>
              <input type="checkbox" checked={filters[toggle.key]} onChange={(event) => onChange({ ...filters, [toggle.key]: event.target.checked })} />
              {t(toggle.labelKey)}
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
