/** DUMB — la tabla de clientes OAuth del MCP. Solo pinta y avisa; revocar es decisión del padre. */
import { useTranslation } from 'react-i18next';
import { formatDateTime } from '@/utils/format';
import type { McpClient } from '@/types/mcpAdmin';

export const MCP_CLIENTS_COLUMNS = '1.4fr 1.6fr 100px 140px 140px 110px';

interface McpClientsTableProps {
  clients: readonly McpClient[];
  /** Cliente cuya revocación va en vuelo. */
  busyId: number | null;
  onRevoke: (client: McpClient) => void;
}

export function McpClientsTable({ clients, busyId, onRevoke }: McpClientsTableProps): React.ReactElement {
  const { t } = useTranslation();
  return (
    <>
      <div className="cp-thead" style={{ gridTemplateColumns: MCP_CLIENTS_COLUMNS, gap: 'var(--cp-sp-3)' }}>
        <span>{t('MCP_ADMIN.COL_APP')}</span>
        <span>{t('MCP_ADMIN.COL_PEOPLE')}</span>
        <span className="cp-num">{t('MCP_ADMIN.COL_TOKENS')}</span>
        <span>{t('MCP_ADMIN.COL_CREATED')}</span>
        <span>{t('MCP_ADMIN.COL_LAST_USE')}</span>
        <span />
      </div>
      {clients.map((client) => (
        <div
          key={client.id}
          className="cp-trow"
          style={{ gridTemplateColumns: MCP_CLIENTS_COLUMNS, gap: 'var(--cp-sp-3)', fontSize: 12, opacity: client.active_tokens === 0 ? 0.6 : 1 }}
        >
          <span style={{ minWidth: 0 }}>
            <strong style={{ overflowWrap: 'anywhere' }}>{client.name || client.client_id}</strong>
            <span className="cp-code" style={{ display: 'block', color: 'var(--cp-text-secondary)', overflowWrap: 'anywhere' }}>
              {client.client_id}
            </span>
          </span>
          <span style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
            {client.people.length === 0 ? (
              <span style={{ color: 'var(--cp-text-secondary)' }}>{t('MCP_ADMIN.NO_PEOPLE')}</span>
            ) : (
              client.people.join(', ')
            )}
          </span>
          <span className="cp-num">{client.active_tokens}</span>
          <span style={{ color: 'var(--cp-text-secondary)' }}>{formatDateTime(client.created_at)}</span>
          <span style={{ color: 'var(--cp-text-secondary)' }}>
            {client.last_used_at ? formatDateTime(client.last_used_at) : t('COMMON.REL_NEVER')}
          </span>
          <span style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="cp-btn cp-btn--ghost"
              disabled={busyId === client.id || client.active_tokens === 0}
              onClick={() => onRevoke(client)}
            >
              {t('DOCS.REVOKE')}
            </button>
          </span>
        </div>
      ))}
    </>
  );
}
