/** SMART — pestaña «Conexiones»: los clientes OAuth del MCP, con sus personas, y revocar su conexión. */
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchMcpClients, revokeMcpClient } from '@/api/mcpAdmin.api';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { Modal } from '@/components/common/Modal';
import { TableSkeleton } from '@/components/common/Skeleton';
import { useHub } from '@/features/shell/HubContext';
import { useAsync } from '@/hooks/useAsync';
import { toApiError } from '@/hooks/useMutation';
import { replaceClient } from '@/utils/mcpAdmin';
import { MCP_CLIENTS_COLUMNS, McpClientsTable } from './McpClientsTable';
import type { McpClient } from '@/types/mcpAdmin';

export function McpClientsPanel(): React.ReactElement {
  const { t } = useTranslation();
  const hub = useHub();
  const [activeOnly, setActiveOnly] = useState<boolean>(true);
  const clients = useAsync<McpClient[]>((signal) => fetchMcpClients(activeOnly, signal), [activeOnly]);
  // Filas ya revocadas: se pintan con la versión nueva sin volver a pedir la lista.
  const [revoked, setRevoked] = useState<{ source: McpClient[]; updated: McpClient[] }>({ source: [], updated: [] });
  const [revoking, setRevoking] = useState<McpClient | null>(null);
  const [isBusy, setIsBusy] = useState<boolean>(false);

  const rows = useMemo<McpClient[]>(() => {
    const base = clients.data ?? [];
    return revoked.source === clients.data
      ? revoked.updated.reduce<McpClient[]>((list, client) => replaceClient(list, client), base)
      : base;
  }, [clients.data, revoked]);

  const confirmRevoke = (): void => {
    if (!revoking) return;
    const target = revoking;
    setIsBusy(true);
    revokeMcpClient(target.id)
      .then((result) => {
        setRevoked((previous) => ({
          source: clients.data ?? [],
          updated: [...(previous.source === clients.data ? previous.updated : []), result.client],
        }));
        hub.notify(t('MCP_ADMIN.REVOKED_OK', { count: result.revoked }), 'success');
      })
      .catch((cause: unknown) => hub.notify(toApiError(cause).message, 'error'))
      .finally(() => {
        setIsBusy(false);
        setRevoking(null);
      });
  };

  return (
    <section className="cp-card">
      <div className="cp-card-head">
        <h2 style={{ fontSize: 14 }}>{t('MCP_ADMIN.CLIENTS_TITLE')}</h2>
        <label style={{ marginLeft: 'auto', display: 'flex', gap: 6, alignItems: 'center', fontSize: 12 }}>
          <input type="checkbox" checked={activeOnly} onChange={(event) => setActiveOnly(event.target.checked)} />
          {t('MCP_ADMIN.ONLY_ACTIVE')}
        </label>
      </div>
      <div className="cp-banner cp-banner--warning" role="note" style={{ margin: '0 16px 12px' }}>
        {t('MCP_ADMIN.NAME_UNVERIFIED')}
      </div>

      {clients.isLoading ? <TableSkeleton rows={3} columns={MCP_CLIENTS_COLUMNS} /> : null}
      {!clients.isLoading && clients.error ? <ErrorState error={clients.error} onRetry={clients.reload} /> : null}
      {!clients.isLoading && !clients.error && rows.length === 0 ? (
        <EmptyState compact icon="power_off" title={t('MCP_ADMIN.CLIENTS_EMPTY')} body={t('MCP_ADMIN.CLIENTS_EMPTY_BODY')} />
      ) : null}
      {!clients.isLoading && !clients.error && rows.length > 0 ? (
        <McpClientsTable clients={rows} busyId={isBusy ? (revoking?.id ?? null) : null} onRevoke={setRevoking} />
      ) : null}

      {revoking ? (
        <Modal
          size="sm"
          onClose={() => setRevoking(null)}
          header={<div style={{ fontSize: 14, fontWeight: 600 }}>{t('MCP_ADMIN.REVOKE_TITLE', { name: revoking.name || revoking.client_id })}</div>}
          footer={
            <>
              <button type="button" className="cp-btn cp-btn--ghost" onClick={() => setRevoking(null)}>
                {t('DOCS.CANCEL')}
              </button>
              <button
                type="button"
                className="cp-btn cp-btn--primary"
                style={{ marginLeft: 'auto' }}
                disabled={isBusy}
                onClick={confirmRevoke}
              >
                {t('DOCS.REVOKE')}
              </button>
            </>
          }
        >
          <p style={{ fontSize: 12 }}>{t('MCP_ADMIN.REVOKE_BODY')}</p>
        </Modal>
      ) : null}
    </section>
  );
}
