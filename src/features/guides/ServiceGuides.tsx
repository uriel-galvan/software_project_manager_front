import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchGuides, fetchTemplates } from '@/api/guides.api';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { TableSkeleton } from '@/components/common/Skeleton';
import { useAsync } from '@/hooks/useAsync';
import { routeToHash } from '@/hooks/useHashRoute';
import type { Environment } from '@/types/api';
import type { GuideStatus as Status } from '@/types/guides';
import { guideHref } from './guideReading';
import { GuideRevisionsSummary, GuideStatus } from './GuideStatus';
import './guides.css';

const STATUSES: readonly Status[] = ['draft', 'published', 'obsolete'];

export function ServiceGuides({ service, env }: { service: string; env: Environment }): React.ReactElement {
  const { t } = useTranslation();
  const id = useId();
  const [status, setStatus] = useState<Status | ''>('');
  const [template, setTemplate] = useState('');
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState('');

  const templates = useAsync((signal) => fetchTemplates(service, signal), [service]);
  const guides = useAsync(
    (signal) => fetchGuides({
      service, status: search ? undefined : status || undefined,
      template: template || undefined, q: search || undefined,
    }, signal),
    [service, status, template, search],
  );
  const templateOptions = new Map<string, string>();
  if (template) templateOptions.set(template, template);
  for (const guide of guides.data ?? []) {
    if (guide.template) templateOptions.set(guide.template, guide.template);
  }
  for (const item of templates.data ?? []) {
    templateOptions.set(item.slug, item.name || item.slug);
  }

  return (
    <section className="guide-page" aria-labelledby={id}>
      <div className="guide-list-heading">
        <h2 id={id}>{t('GUIDES.TITLE')}</h2>
        <a className="cp-btn cp-btn--ghost" href={`#${routeToHash({ env, screen: 'templates', slug: service })}`}>
          {t('TEMPLATES.TITLE')}
        </a>
      </div>
      <form className="guide-filters" onSubmit={(event) => {
        event.preventDefault();
        setSearch(query.trim());
      }}>
        <div className="guide-field">
          <label htmlFor={`${id}-query`}>{t('GUIDES.SEARCH')}</label>
          <input id={`${id}-query`} className="cp-input" type="search" value={query} maxLength={300}
            onChange={(event) => {
              setQuery(event.target.value);
              if (!event.target.value.trim()) setSearch('');
            }}
          />
        </div>
        <button className="cp-btn cp-btn--primary" type="submit">{t('GUIDES.SEARCH')}</button>
        <div className="guide-field">
          <label htmlFor={`${id}-status`}>{t('GUIDES.STATUS_FILTER')}</label>
          <select id={`${id}-status`} className="cp-select" value={search ? 'published' : status}
            disabled={Boolean(search)}
            onChange={(event) => {
              const value = event.target.value;
              setStatus(STATUSES.find((option) => option === value) ?? '');
            }}>
            <option value="">{t('GUIDES.ALL_STATUSES')}</option>
            {STATUSES.map((option) => (
              <option key={option} value={option}>{t(`GUIDES.STATUS.${option}`)}</option>
            ))}
          </select>
        </div>
        <div className="guide-field">
          <label htmlFor={`${id}-template`}>{t('GUIDES.TEMPLATE_FILTER')}</label>
          <select id={`${id}-template`} className="cp-select" value={template}
            onChange={(event) => setTemplate(event.target.value)}>
            <option value="">{t('GUIDES.ALL_TEMPLATES')}</option>
            {Array.from(templateOptions).map(([slug, name]) => (
              <option key={slug} value={slug}>{name}</option>
            ))}
          </select>
        </div>
      </form>
      {search ? <p className="guide-muted">{t('GUIDES.SEARCH_PUBLISHED', { query: search })}</p> : null}
      {templates.error ? (
        <p className="guide-muted">
          {t('GUIDES.TEMPLATE_ERROR')}{' '}
          <button className="cp-btn cp-btn--ghost" type="button" onClick={templates.reload}>
            {t('COMMON.RETRY')}
          </button>
        </p>
      ) : null}
      <div className="cp-card guide-list">
        {guides.isLoading ? <TableSkeleton columns="1fr 1fr" rows={4} /> : guides.error ? (
          <ErrorState error={guides.error} onRetry={guides.reload} />
        ) : guides.data?.length ? (
          <ul className="guide-list-items">
            {guides.data.map((guide) => (
              <li key={guide.id} className="guide-list-item">
                <div className="guide-list-heading">
                  <a className="guide-link" href={guideHref(env, service, guide.slug)}>
                    {guide.title || guide.slug}
                  </a>
                  <GuideStatus guide={guide} />
                </div>
                <GuideRevisionsSummary guide={guide} />
                {'channels' in guide && guide.channels.length ? (
                  <p className="guide-muted">{t('GUIDES.CHANNELS', {
                    names: guide.channels.map((channel) => t(`GUIDES.CHANNEL.${channel}`, {
                      defaultValue: channel,
                    })).join(', '),
                  })}</p>
                ) : null}
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon="menu_book"
            title={t(search || status || template ? 'GUIDES.NO_MATCH' : 'GUIDES.EMPTY')} />
        )}
      </div>
    </section>
  );
}
