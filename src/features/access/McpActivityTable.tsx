/** DUMB — el detalle de la bitácora del MCP, una fila por llamada. */
import { useTranslation } from 'react-i18next';
import { formatDateTime } from '@/utils/format';
import { actorKindKey, credentialKey, isUntrustedActor, reasonKey } from '@/utils/mcpAdmin';
import type { McpActivityEntry, McpOutcome } from '@/types/mcpAdmin';

export const MCP_ACTIVITY_COLUMNS = '130px minmax(180px, 1.3fr) 110px minmax(120px, 1fr) 90px minmax(140px, 1.2fr) minmax(130px, 1fr) 110px';

const OUTCOME_COLOR: Record<McpOutcome, string> = {
  ok: 'var(--cp-success)',
  error: 'var(--cp-error)',
  denied: 'var(--cp-warning)',
};

interface McpActivityTableProps {
  entries: readonly McpActivityEntry[];
}

export function McpActivityTable({ entries }: McpActivityTableProps): React.ReactElement {
  const { t } = useTranslation();
  return (
    <>
      <div className="cp-thead" style={{ gridTemplateColumns: MCP_ACTIVITY_COLUMNS, gap: 'var(--cp-sp-3)' }}>
        <span>{t('MCP_ADMIN.COL_DATE')}</span>
        <span>{t('MCP_ADMIN.COL_WHO')}</span>
        <span>{t('MCP_ADMIN.COL_CREDENTIAL')}</span>
        <span>{t('MCP_ADMIN.COL_TOOL')}</span>
        <span>{t('MCP_ADMIN.COL_ACCESS')}</span>
        <span>{t('MCP_ADMIN.COL_TARGET')}</span>
        <span>{t('MCP_ADMIN.COL_OUTCOME')}</span>
        <span>{t('MCP_ADMIN.COL_IP')}</span>
      </div>
      {entries.map((entry) => (
        <div
          key={entry.id}
          className="cp-trow"
          style={{ gridTemplateColumns: MCP_ACTIVITY_COLUMNS, gap: 'var(--cp-sp-3)', fontSize: 12, alignItems: 'start' }}
          title={[entry.user_agent, entry.forwarded_for].filter(Boolean).join('\n') || undefined}
        >
          <span style={{ color: 'var(--cp-text-secondary)' }}>{formatDateTime(entry.created_at)}</span>
          <span style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
            <strong>{entry.actor || t(actorKindKey(entry.actor_kind))}</strong>
            <span style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 3 }}>
              <span
                className="cp-tag"
                style={isUntrustedActor(entry.actor_kind) ? { background: 'var(--cp-error-surface)', color: 'var(--cp-error)', fontWeight: 600 } : undefined}
              >
                {t(actorKindKey(entry.actor_kind))}
              </span>
              {entry.person_status ? <span className="cp-tag">{t(`ACCESS.STATUS.${entry.person_status}`)}</span> : null}
            </span>
          </span>
          <span>
            {t(credentialKey(entry.credential))}
            {entry.client ? <span style={{ display: 'block', fontSize: 'var(--cp-fs-small)', color: 'var(--cp-text-secondary)', overflowWrap: 'anywhere' }}>{entry.client}</span> : null}
          </span>
          <span className="cp-code" style={{ overflowWrap: 'anywhere' }}>{entry.tool}</span>
          <span style={{ fontWeight: entry.access === 'write' ? 600 : 400 }}>{t(`MCP_ADMIN.ACCESS.${entry.access}`)}</span>
          <span style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
            {entry.service || '—'}
            {entry.ref ? <span className="cp-code" style={{ display: 'block', fontSize: 'var(--cp-fs-small)', color: 'var(--cp-text-secondary)' }}>{entry.ref}</span> : null}
          </span>
          <span style={{ color: OUTCOME_COLOR[entry.outcome], fontWeight: 600 }}>
            {t(`MCP_ADMIN.OUTCOME.${entry.outcome}`)}
            {entry.reason ? (
              <span style={{ display: 'block', fontWeight: 400, color: 'var(--cp-text-secondary)' }} title={entry.reason}>
                {t(reasonKey(entry.reason))}
              </span>
            ) : null}
          </span>
          <span className="cp-code" style={{ overflowWrap: 'anywhere' }}>{entry.ip ?? '—'}</span>
        </div>
      ))}
    </>
  );
}
