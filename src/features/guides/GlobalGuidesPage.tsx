import { useEffect, useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchGuidePage } from '@/api/guides.api';
import { fetchSystems } from '@/api/systems.api';
import { ServiceFilter } from '@/components/common/ServiceFilter';
import { useHub, useServiceName } from '@/features/shell/HubContext';
import { useAsync } from '@/hooks/useAsync';
import { useRouteQuery } from '@/hooks/useRouteQuery';
import type { Environment } from '@/types/api';
import type { GuideStatus } from '@/types/guides';
import { GuideList } from './GuideList';
import './guides.css';
import { ManualAreaNav } from './ManualAreaNav';

const PAGE_SIZE = 50;
const STATUSES: readonly GuideStatus[] = ['draft', 'published', 'obsolete'];

export function GlobalGuidesPage({ env }: { env: Environment }): React.ReactElement {
  const { t } = useTranslation();
  const { services } = useHub();
  const serviceName = useServiceName();
  const statusId = useId();
  const [query, patch] = useRouteQuery();
  const service = query.get('service') || '';
  const system = query.get('system') || '';
  const status = STATUSES.find(value => value === query.get('status')) || '';
  const rawOffset = Number(query.get('offset'));
  const offset = Number.isSafeInteger(rawOffset) && rawOffset >= 0 ? rawOffset : 0;
  const search = query.get('q') || '';
  const [draft, setDraft] = useState(search);
  useEffect(() => setDraft(search), [search]);
  const page = useAsync(
    (signal) => fetchGuidePage({ environment: env, service: service || undefined, system: system || undefined,
      status: search ? undefined : status || undefined, q: search || undefined, limit: PAGE_SIZE, offset }, signal),
    [env, service, system, status, search, offset],
  );
  const systems = useAsync((signal) => fetchSystems(signal), []);
  const nextOffset = page.data?.next_offset;
  const emptyKey = service || system || status || search ? 'GUIDES.NO_MATCH' : 'GUIDES.GLOBAL_EMPTY';

  return (
    <section className="guide-page">
      <h1>{t('UX.MANUALS')}</h1>
      <p className="guide-muted">{t('UX.MANUALS_INTRO')}</p>
      <ManualAreaNav env={env} active="manuals" />
      <form className="guide-filters" onSubmit={event => { event.preventDefault(); patch({ q: draft.trim(), offset: undefined }); }}>
        <div className="guide-field"><label htmlFor={`${statusId}-search`}>{t('UX.SEARCH_MANUALS')}</label>
          <input id={`${statusId}-search`} type="search" className="cp-input" maxLength={300} value={draft} onChange={event => { setDraft(event.target.value); if (!event.target.value.trim()) patch({ q: undefined, offset: undefined }); }} />
        </div>
        <button className="cp-btn cp-btn--primary" type="submit">{t('GUIDES.SEARCH')}</button>
        <ServiceFilter services={services.map(item => ({ slug: item.reg_slug, name: item.reg_name || item.reg_slug }))} value={service} onChange={(value) => {
          patch({ service: value, offset: undefined });
        }} />
        {systems.data?.length ? (
          <div className="guide-field">
            <label htmlFor={`${statusId}-system`}>{t('SYSTEM_GROUP.FILTER')}</label>
            <select id={`${statusId}-system`} className="cp-select" value={system}
              onChange={(event) => patch({ system: event.target.value || undefined, offset: undefined })}>
              <option value="">{t('SYSTEM_GROUP.ALL')}</option>
              {systems.data.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
            </select>
          </div>
        ) : null}
        <div className="guide-field">
          <label htmlFor={statusId}>{t('GUIDES.STATUS_FILTER')}</label>
          <select id={statusId} className="cp-select" value={search ? '' : status} disabled={Boolean(search)} onChange={(event) => {
            patch({ status: STATUSES.find((option) => option === event.target.value), offset: undefined });
          }}>
            <option value="">{t('GUIDES.ALL_STATUSES')}</option>
            {STATUSES.map((option) => <option key={option} value={option}>{t(`GUIDES.STATUS.${option}`)}</option>)}
          </select>
        </div>
      </form>
      {search ? <p className="guide-muted">{t('GUIDES.SEARCH_PUBLISHED', { query: search })}</p> : null}
      <GuideList env={env} request={{ ...page, data: page.data?.guides ?? null }}
        emptyTitle={t(emptyKey)} serviceName={serviceName} />
      {offset > 0 || nextOffset != null ? (
        <nav className="guide-pagination" aria-label={t('GUIDES.PAGINATION')}>
          <button className="cp-btn cp-btn--ghost" type="button" disabled={page.isLoading || offset === 0}
            onClick={() => patch({ offset: String(Math.max(0, offset - PAGE_SIZE)) })}>{t('GUIDES.PREVIOUS_PAGE')}</button>
          <span aria-live="polite">{t('GUIDES.PAGE_NUMBER', { page: offset / PAGE_SIZE + 1 })}</span>
          <button className="cp-btn cp-btn--ghost" type="button" disabled={page.isLoading || nextOffset == null}
            onClick={() => { if (nextOffset != null) patch({ offset: String(nextOffset) }); }}>{t('GUIDES.NEXT_PAGE')}</button>
        </nav>
      ) : null}
    </section>
  );
}
