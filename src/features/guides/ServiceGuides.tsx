import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchGuides, fetchTemplates } from '@/api/guides.api';
import { useServiceName } from '@/features/shell/HubContext';
import { useAsync } from '@/hooks/useAsync';
import { routeToHash } from '@/hooks/useHashRoute';
import type { Environment } from '@/types/api';
import type { GuideStatus as Status } from '@/types/guides';
import type { ServiceSystemRef } from '@/types/systems';
import { GuideList } from './GuideList';
import './guides.css';

const STATUSES: readonly Status[] = ['draft', 'published', 'obsolete'];

interface ServiceGuidesProps {
  service: string;
  env: Environment;
  /** Si el servicio pertenece a un sistema con más servicios, sus guías se muestran juntas. */
  system?: ServiceSystemRef | null;
}

export function ServiceGuides({ service, env, system }: ServiceGuidesProps): React.ReactElement {
  const { t } = useTranslation();
  const serviceName = useServiceName();
  const hasLinked = Boolean(system?.members.length);
  const [includeLinked, setIncludeLinked] = useState(true);
  const showLinked = hasLinked && includeLinked;
  const id = useId();
  const [status, setStatus] = useState<Status | ''>('');
  const [template, setTemplate] = useState('');
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState('');

  const templates = useAsync((signal) => fetchTemplates(service, signal), [service]);
  const guides = useAsync(
    (signal) => fetchGuides({
      service, status: search ? undefined : status || undefined,
      template: template || undefined, q: search || undefined, include_linked: showLinked || undefined,
    }, signal),
    [service, status, template, search, showLinked],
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
          <select id={`${id}-status`} className="cp-select" value={search ? '' : status}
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
      {hasLinked && system ? (
        <label className="guide-linked-toggle">
          <input type="checkbox" checked={includeLinked} onChange={(event) => setIncludeLinked(event.target.checked)} />
          {t('SYSTEM_GROUP.INCLUDE_LINKED', { system: system.name })}
        </label>
      ) : null}
      {search ? <p className="guide-muted">{t('GUIDES.SEARCH_PUBLISHED', { query: search })}</p> : null}
      {templates.error ? (
        <p className="guide-muted">
          {t('GUIDES.TEMPLATE_ERROR')}{' '}
          <button className="cp-btn cp-btn--ghost" type="button" onClick={templates.reload}>
            {t('COMMON.RETRY')}
          </button>
        </p>
      ) : null}
      <GuideList request={guides} env={env} serviceName={showLinked ? serviceName : undefined}
        emptyTitle={t(search || status || template ? 'GUIDES.NO_MATCH' : 'GUIDES.EMPTY')} />
    </section>
  );
}
