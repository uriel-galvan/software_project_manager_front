/** DUMB — «Quién lo usa»: quién llamó al MCP en la ventana, con distintivos para lo que no está en la lista. */
import { useTranslation } from 'react-i18next';
import { formatDateTime } from '@/utils/format';
import { actorKindKey, isUntrustedActor } from '@/utils/mcpAdmin';
import type { McpWho } from '@/types/mcpAdmin';

export const MCP_WHO_COLUMNS = 'minmax(220px, 1.6fr) 130px 80px 80px 80px 140px minmax(160px, 1.2fr)';

interface McpWhoTableProps {
  who: readonly McpWho[];
}

export function McpWhoTable({ who }: McpWhoTableProps): React.ReactElement {
  const { t } = useTranslation();
  return (
    <>
      <div className="cp-thead" style={{ gridTemplateColumns: MCP_WHO_COLUMNS, gap: 'var(--cp-sp-3)' }}>
        <span>{t('MCP_ADMIN.COL_WHO')}</span>
        <span>{t('MCP_ADMIN.COL_IP')}</span>
        <span className="cp-num">{t('MCP_ADMIN.COL_CALLS')}</span>
        <span className="cp-num">{t('MCP_ADMIN.COL_WRITES')}</span>
        <span className="cp-num">{t('MCP_ADMIN.COL_DENIED')}</span>
        <span>{t('MCP_ADMIN.COL_LAST_AT')}</span>
        <span>{t('MCP_ADMIN.COL_TOOLS')}</span>
      </div>
      {who.map((row) => (
        <div
          key={`${row.person_id ?? 'x'}|${row.actor}|${row.actor_kind}|${row.ip ?? ''}`}
          className="cp-trow"
          style={{ gridTemplateColumns: MCP_WHO_COLUMNS, gap: 'var(--cp-sp-3)', fontSize: 12, alignItems: 'start' }}
        >
          <span style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
            <strong>{row.actor || t(actorKindKey(row.actor_kind))}</strong>
            <span style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 3 }}>
              <span className="cp-tag">{t(actorKindKey(row.actor_kind))}</span>
              {row.person_status ? <span className="cp-tag">{t(`ACCESS.STATUS.${row.person_status}`, { defaultValue: row.person_status })}</span> : null}
              {!row.listed ? (
                <span className="cp-tag" style={{ background: 'var(--cp-warning-surface)', color: 'var(--cp-warning)', fontWeight: 600 }}>
                  {t('MCP_ADMIN.UNLISTED_TAG')}
                </span>
              ) : null}
              {isUntrustedActor(row.actor_kind) ? (
                <span className="cp-tag" style={{ background: 'var(--cp-error-surface)', color: 'var(--cp-error)', fontWeight: 600 }}>
                  {t(row.actor_kind === 'anonymous' ? 'MCP_ADMIN.ANON_TAG' : 'MCP_ADMIN.UNKNOWN_TAG')}
                </span>
              ) : null}
            </span>
          </span>
          <span className="cp-code" style={{ overflowWrap: 'anywhere' }}>{row.ip ?? '—'}</span>
          <span className="cp-num">{row.calls}</span>
          <span className="cp-num">{row.writes}</span>
          <span className="cp-num" style={{ color: row.denied > 0 ? 'var(--cp-error)' : undefined }}>{row.denied}</span>
          <span style={{ color: 'var(--cp-text-secondary)' }}>{formatDateTime(row.last_at)}</span>
          <span style={{ minWidth: 0 }}>
            <span style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
              {row.tools.map((tool) => (
                <span key={tool} className="cp-tag cp-code">{tool}</span>
              ))}
            </span>
            {row.user_agents.length > 0 ? (
              <span
                className="cp-ellipsis"
                style={{ display: 'block', marginTop: 3, fontSize: 'var(--cp-fs-small)', color: 'var(--cp-text-secondary)' }}
                title={row.user_agents.join('\n')}
              >
                {row.user_agents.join(' · ')}
              </span>
            ) : null}
          </span>
        </div>
      ))}
    </>
  );
}
