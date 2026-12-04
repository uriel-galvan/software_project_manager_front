/** Cómo conectar Claude Code al MCP del hub iniciando sesión con GitHub, sin token. */
import { useTranslation } from 'react-i18next';
import { copyText } from '@/utils/clipboard';
import { mcpConnectCommand } from '@/utils/docs';
import type { SnackbarSeverity } from '@/types/ui';

interface ConnectCardProps {
  hubUrl: string;
  /** Clientes MCP que la persona tiene conectados (`mcp_clients` de `/auth/me/`); 0 o ausente no se muestra. */
  connectedClients?: number;
  notify: (text: string, severity: SnackbarSeverity) => void;
}

export function ConnectCard({ hubUrl, notify, connectedClients }: ConnectCardProps): React.ReactElement {
  const { t } = useTranslation();
  const command = mcpConnectCommand(hubUrl);

  const onCopy = (): void => {
    void copyText(command).then((isCopied) =>
      notify(t(isCopied ? 'DOCS.CONNECT_COPIED' : 'DOCS.CONNECT_COPY_FAILED'), isCopied ? 'success' : 'error'),
    );
  };

  return (
    <section className="cp-card" style={{ marginTop: 'var(--cp-sp-5)' }}>
      <div className="cp-card-head">
        <h2 style={{ fontSize: 14 }}>{t('DOCS.CONNECT_TITLE')}</h2>
      </div>
      <div style={{ padding: '0 16px 16px', fontSize: 12 }}>
        <p style={{ color: 'var(--cp-text-secondary)', margin: '0 0 8px' }}>
          {t('DOCS.CONNECT_HINT')}
        </p>
        <div style={{ display: 'flex', gap: 'var(--cp-sp-3)', alignItems: 'center' }}>
          <code className="cp-code" style={{ flex: 1, wordBreak: 'break-all' }}>
            {command}
          </code>
          <button type="button" className="cp-btn cp-btn--ghost" onClick={onCopy}>
            {t('DOCS.CONNECT_COPY')}
          </button>
        </div>
        <p style={{ color: 'var(--cp-text-secondary)', margin: '8px 0 0' }}>
          {t('DOCS.CONNECT_STEPS')}
        </p>
        {connectedClients ? (
          <p style={{ margin: '8px 0 0' }} role="status">
            {t('MCP_ADMIN.MY_CLIENTS', { count: connectedClients })}
          </p>
        ) : null}
      </div>
    </section>
  );
}
