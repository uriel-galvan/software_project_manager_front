/** SMART — pestaña «Hallazgos» de Gestión: lo que el pipeline y los agentes no pudieron arreglar. */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { updateFindingStatus } from '@/api/findings.api';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { Segmented } from '@/components/common/Segmented';
import { TableSkeleton } from '@/components/common/Skeleton';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { toApiError } from '@/hooks/useMutation';
import { canChangeFinding, FINDING_STATUSES } from '@/utils/findings';
import { FindingsFilters } from './FindingsFilters';
import { FINDINGS_COLUMNS, FindingsTable } from './FindingsTable';
import { useFindingsFeed } from './useFindingsFeed';
import type { Finding, FindingOrigin, FindingStatus } from '@/types/findings';
import { useEnvironment, useMe, useNotify, useServices } from '@/stores/hubSelectors';

export function FindingsPanel(): React.ReactElement {
  const { t } = useTranslation();
  const environment = useEnvironment();
  const me = useMe();
  const notify = useNotify();
  const hubServices = useServices();
  const [status, setStatus] = useState<FindingStatus>('open');
  const [service, setService] = useState<string>('');
  const [origin, setOrigin] = useState<FindingOrigin | ''>('');
  const [kind, setKind] = useState<string>('');
  const [queryInput, setQueryInput] = useState<string>('');
  const q = useDebouncedValue(queryInput);
  const [busyId, setBusyId] = useState<number | null>(null);

  const feed = useFindingsFeed({ service, origin, kind, q, status });
  const view = feed.view;

  const onChangeStatus = (finding: Finding, next: FindingStatus): void => {
    setBusyId(finding.id);
    updateFindingStatus(finding.id, next)
      .then((updated) => {
        feed.applyUpdate(updated);
        notify(t(`FINDINGS.DONE.${next}`), 'success');
      })
      .catch((cause: unknown) => notify(toApiError(cause).message, 'error'))
      .finally(() => setBusyId(null));
  };

  const services = hubServices.map((item) => ({ slug: item.reg_slug, name: item.reg_name }));
  const hasFilters = Boolean(service || origin || kind || q.trim());

  return (
    <section className="cp-card" style={{ marginTop: 'var(--cp-sp-5)' }}>
      <div className="cp-card-head">
        <h2 style={{ fontSize: 14 }}>{t('FINDINGS.TITLE')}</h2>
        <div style={{ marginLeft: 'auto' }}>
          <Segmented<FindingStatus>
            ariaLabel={t('FINDINGS.FILTER_STATUS')}
            value={status}
            onChange={setStatus}
            options={FINDING_STATUSES.map((value) => ({
              value,
              label: t(`FINDINGS.TAB.${value}`, { n: view?.counts[value] ?? 0 }),
            }))}
          />
        </div>
      </div>
      <p style={{ fontSize: 12, color: 'var(--cp-text-secondary)', margin: '0 16px 12px' }}>{t('FINDINGS.INTRO')}</p>

      <FindingsFilters
        services={services}
        kinds={view?.kinds ?? []}
        service={service}
        origin={origin}
        kind={kind}
        query={queryInput}
        onService={setService}
        onOrigin={setOrigin}
        onKind={setKind}
        onQuery={setQueryInput}
      />

      {feed.isLoading ? <TableSkeleton rows={4} columns={FINDINGS_COLUMNS} /> : null}
      {!feed.isLoading && feed.error ? <ErrorState error={feed.error} onRetry={feed.reload} /> : null}
      {!feed.isLoading && !feed.error && view && view.findings.length === 0 ? (
        <EmptyState
          compact
          icon="fact_check"
          title={t(hasFilters ? 'COMMON.NO_RESULTS' : 'FINDINGS.EMPTY')}
          body={hasFilters ? undefined : t('FINDINGS.EMPTY_BODY')}
        />
      ) : null}
      {!feed.isLoading && !feed.error && view && view.findings.length > 0 ? (
        <>
          <FindingsTable
            findings={view.findings}
            env={environment}
            canChange={(finding) => canChangeFinding(me, finding)}
            busyId={busyId}
            onChangeStatus={onChangeStatus}
          />
          {feed.moreError ? (
            <p role="alert" style={{ fontSize: 12, color: 'var(--cp-error)', padding: '8px 16px' }}>
              {feed.moreError.message}
            </p>
          ) : null}
          {view.nextOffset !== null ? (
            <div style={{ padding: 'var(--cp-sp-4)', textAlign: 'center' }}>
              <button type="button" className="cp-btn cp-btn--ghost" disabled={feed.isLoadingMore} onClick={feed.loadMore}>
                {t('FINDINGS.LOAD_MORE')}
              </button>
            </div>
          ) : null}
        </>
      ) : null}
    </section>
  );
}
