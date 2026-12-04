/** SMART — la vista «Quién lo usa» de la bitácora: pide el resumen por actor de la ventana elegida. */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchMcpWho } from '@/api/mcpAdmin.api';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { TableSkeleton } from '@/components/common/Skeleton';
import { useAsync } from '@/hooks/useAsync';
import { MCP_WHO_COLUMNS, McpWhoTable } from './McpWhoTable';
import type { McpWho } from '@/types/mcpAdmin';

interface McpWhoViewProps {
  days: number;
}

export function McpWhoView({ days }: McpWhoViewProps): React.ReactElement {
  const { t } = useTranslation();
  const [unlisted, setUnlisted] = useState<boolean>(false);
  const who = useAsync<McpWho[]>((signal) => fetchMcpWho(days, unlisted, signal), [days, unlisted]);
  const rows = who.data ?? [];

  return (
    <>
      <div style={{ padding: '0 16px 12px' }}>
        <label style={{ display: 'inline-flex', gap: 6, alignItems: 'center', fontSize: 12 }}>
          <input type="checkbox" checked={unlisted} onChange={(event) => setUnlisted(event.target.checked)} />
          {t('MCP_ADMIN.ONLY_UNLISTED')}
        </label>
      </div>
      {who.isLoading ? <TableSkeleton rows={4} columns={MCP_WHO_COLUMNS} /> : null}
      {!who.isLoading && who.error ? <ErrorState error={who.error} onRetry={who.reload} /> : null}
      {!who.isLoading && !who.error && rows.length === 0 ? (
        <EmptyState
          compact
          icon="visibility_off"
          title={t(unlisted ? 'MCP_ADMIN.WHO_EMPTY_UNLISTED' : 'MCP_ADMIN.WHO_EMPTY')}
          body={t('MCP_ADMIN.WHO_EMPTY_BODY', { days })}
        />
      ) : null}
      {!who.isLoading && !who.error && rows.length > 0 ? <McpWhoTable who={rows} /> : null}
    </>
  );
}
