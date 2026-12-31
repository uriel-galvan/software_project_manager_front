/** SMART — la vista «Detalle» de la bitácora: llamadas una por una, con filtros y «Ver más» acumulativo. */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { TableSkeleton } from '@/components/common/Skeleton';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { MCP_ACTIVITY_COLUMNS, McpActivityTable } from './McpActivityTable';
import { McpActivityFilters } from './McpActivityFilters';
import { useMcpActivityFeed } from './useMcpActivityFeed';
import type { McpAccess, McpOutcome } from '@/types/mcpAdmin';
import { useServices } from '@/stores/hubSelectors';

interface McpDetailViewProps {
  days: number;
}

export function McpDetailView({ days }: McpDetailViewProps): React.ReactElement {
  const { t } = useTranslation();
  const hubServices = useServices();
  const [personInput, setPersonInput] = useState<string>('');
  const [toolInput, setToolInput] = useState<string>('');
  const [service, setService] = useState<string>('');
  const [outcome, setOutcome] = useState<McpOutcome | ''>('');
  const [access, setAccess] = useState<McpAccess | ''>('');
  const [unlisted, setUnlisted] = useState<boolean>(false);
  const person = useDebouncedValue(personInput).trim();
  const tool = useDebouncedValue(toolInput).trim();

  const feed = useMcpActivityFeed({
    person: person || undefined,
    tool: tool || undefined,
    service: service || undefined,
    outcome: outcome || undefined,
    access: access || undefined,
    unlisted: unlisted ? true : undefined,
    days,
  });
  const entries = feed.entries ?? [];
  const services = hubServices.map((item) => ({ slug: item.reg_slug, name: item.reg_name }));

  return (
    <>
      <McpActivityFilters
        services={services}
        person={personInput}
        tool={toolInput}
        service={service}
        outcome={outcome}
        access={access}
        unlisted={unlisted}
        onPerson={setPersonInput}
        onTool={setToolInput}
        onService={setService}
        onOutcome={setOutcome}
        onAccess={setAccess}
        onUnlisted={setUnlisted}
      />
      {feed.isLoading ? <TableSkeleton rows={5} columns={MCP_ACTIVITY_COLUMNS} /> : null}
      {!feed.isLoading && feed.error ? <ErrorState error={feed.error} onRetry={feed.reload} /> : null}
      {!feed.isLoading && !feed.error && entries.length === 0 ? (
        <EmptyState compact icon="history_toggle_off" title={t('MCP_ADMIN.ACTIVITY_EMPTY')} body={t('MCP_ADMIN.ACTIVITY_EMPTY_BODY', { days })} />
      ) : null}
      {!feed.isLoading && !feed.error && entries.length > 0 ? (
        <>
          <McpActivityTable entries={entries} />
          {feed.moreError ? (
            <p role="alert" style={{ fontSize: 12, color: 'var(--cp-error)', padding: '8px 16px' }}>
              {feed.moreError.message}
            </p>
          ) : null}
          {feed.hasMore ? (
            <div style={{ padding: 'var(--cp-sp-4)', textAlign: 'center' }}>
              <button type="button" className="cp-btn cp-btn--ghost" disabled={feed.isLoadingMore} onClick={feed.loadMore}>
                {t('MCP_ADMIN.LOAD_MORE')}
              </button>
            </div>
          ) : null}
        </>
      ) : null}
    </>
  );
}
