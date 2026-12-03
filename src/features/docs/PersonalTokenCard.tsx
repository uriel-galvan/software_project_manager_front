/** El token personal para conectar un cliente MCP como tú. Se muestra una sola vez al generarlo. */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { issueMyToken } from '@/api/access.api';
import { ApiError } from '@/api/client';
import { copyText } from '@/utils/clipboard';
import { mcpAddCommand } from '@/utils/docs';
import type { SnackbarSeverity } from '@/types/ui';

interface PersonalTokenCardProps {
  hubUrl: string;
  /** Ya generó uno antes: generar otro deja sin efecto el anterior. */
  hasToken: boolean;
  notify: (text: string, severity: SnackbarSeverity) => void;
}

export function PersonalTokenCard({ hubUrl, hasToken, notify }: PersonalTokenCardProps): React.ReactElement {
  const { t } = useTranslation();
  const [token, setToken] = useState<string>('');
  const [isBusy, setIsBusy] = useState<boolean>(false);
  const command = token ? mcpAddCommand(hubUrl, token) : '';

  const generate = (): void => {
    setIsBusy(true);
    issueMyToken()
      .then((issued) => setToken(issued.token))
      .catch((cause: unknown) => notify(cause instanceof ApiError ? cause.message : String(cause), 'error'))
      .finally(() => setIsBusy(false));
  };

  const copy = (): void => {
    void copyText(command).then((isCopied) =>
      notify(t(isCopied ? 'DOCS.CONNECT_COPIED' : 'DOCS.CONNECT_COPY_FAILED'), isCopied ? 'success' : 'error'),
    );
  };

  return (
    <section className="cp-card" style={{ marginTop: 'var(--cp-sp-5)' }}>
      <div className="cp-card-head">
        <h2 style={{ fontSize: 14 }}>{t('ACCESS.TOKEN_TITLE')}</h2>
        <button
          type="button"
          className="cp-btn cp-btn--primary"
          style={{ marginLeft: 'auto' }}
          disabled={isBusy}
          onClick={generate}
        >
          {t(hasToken || token ? 'ACCESS.TOKEN_REGENERATE' : 'ACCESS.TOKEN_GENERATE')}
        </button>
      </div>
      <div style={{ padding: '0 16px 16px', fontSize: 12 }}>
        <p style={{ color: 'var(--cp-text-secondary)', margin: '0 0 8px' }}>{t('ACCESS.TOKEN_HINT')}</p>
        {token ? (
          <>
            <div style={{ display: 'flex', gap: 'var(--cp-sp-3)', alignItems: 'center' }}>
              <code className="cp-code" style={{ flex: 1, wordBreak: 'break-all' }}>
                {command}
              </code>
              <button type="button" className="cp-btn cp-btn--ghost" onClick={copy}>
                {t('DOCS.CONNECT_COPY')}
              </button>
            </div>
            <p style={{ color: 'var(--cp-warning)', margin: '8px 0 0' }} role="status">
              {t('ACCESS.TOKEN_ONCE')}
            </p>
          </>
        ) : null}
      </div>
    </section>
  );
}
