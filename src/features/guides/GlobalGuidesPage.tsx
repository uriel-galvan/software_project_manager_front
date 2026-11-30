import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchGuidePage } from '@/api/guides.api';
import { ServiceFilter } from '@/components/common/ServiceFilter';
import { useHub, useServiceName } from '@/features/shell/HubContext';
import { useAsync } from '@/hooks/useAsync';
import type { Environment } from '@/types/api';
import type { GuideStatus } from '@/types/guides';
import { GuideList } from './GuideList';
import './guides.css';

const PAGE_SIZE = 50;
const STATUSES: readonly GuideStatus[] = ['draft', 'published', 'obsolete'];

export function GlobalGuidesPage({ env }: { env: Environment }): React.ReactElement {
  const { t } = useTranslation();
  const { rows } = useHub();
  const serviceName = useServiceName();
  const statusId = useId();
  const [service, setService] = useState('');
  const [status, setStatus] = useState<GuideStatus | ''>('');
  const [offset, setOffset] = useState(0);
  const page = useAsync(
    (signal) => fetchGuidePage({ environment: env, service: service || undefined,
      status: status || undefined, limit: PAGE_SIZE, offset }, signal),
    [env, service, status, offset],
  );
  const nextOffset = page.data?.next_offset;
  const emptyKey = service || status ? 'GUIDES.NO_MATCH' : 'GUIDES.GLOBAL_EMPTY';

  return (
    <main className="guide-page">
      <h1>{t('GUIDES.TITLE')}</h1>
      <div className="guide-filters">
        <ServiceFilter services={rows} value={service} onChange={(value) => {
          setService(value);
          setOffset(0);
        }} />
        <div className="guide-field">
          <label htmlFor={statusId}>{t('GUIDES.STATUS_FILTER')}</label>
          <select id={statusId} className="cp-select" value={status} onChange={(event) => {
            setStatus(STATUSES.find((option) => option === event.target.value) ?? '');
            setOffset(0);
          }}>
            <option value="">{t('GUIDES.ALL_STATUSES')}</option>
            {STATUSES.map((option) => <option key={option} value={option}>{t(`GUIDES.STATUS.${option}`)}</option>)}
          </select>
        </div>
      </div>
      <GuideList env={env} request={{ ...page, data: page.data?.guides ?? null }}
        emptyTitle={t(emptyKey)} serviceName={serviceName} />
      {offset > 0 || nextOffset != null ? (
        <nav className="guide-pagination" aria-label={t('GUIDES.PAGINATION')}>
          <button className="cp-btn cp-btn--ghost" type="button" disabled={page.isLoading || offset === 0}
            onClick={() => setOffset(offset - PAGE_SIZE)}>{t('GUIDES.PREVIOUS_PAGE')}</button>
          <span aria-live="polite">{t('GUIDES.PAGE_NUMBER', { page: offset / PAGE_SIZE + 1 })}</span>
          <button className="cp-btn cp-btn--ghost" type="button" disabled={page.isLoading || nextOffset == null}
            onClick={() => { if (nextOffset != null) setOffset(nextOffset); }}>{t('GUIDES.NEXT_PAGE')}</button>
        </nav>
      ) : null}
    </main>
  );
}
