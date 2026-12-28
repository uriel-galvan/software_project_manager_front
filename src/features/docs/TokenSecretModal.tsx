/** El token de un escritor, recién emitido. Se muestra una sola vez. */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal } from '@/components/common/Modal';
import { copyText } from '@/utils/clipboard';
import { mcpAddCommand } from '@/utils/docs';

interface TokenSecretModalProps {
  writerName: string;
  token: string;
  /** URL con la que el cliente MCP llega al hub. */
  hubUrl: string;
  onClose: () => void;
}

export function TokenSecretModal({
  writerName,
  token,
  hubUrl,
  onClose,
}: TokenSecretModalProps): React.ReactElement {
  const { t } = useTranslation();
  const [copied, setCopied] = useState<'token' | 'command' | null>(null);
  const command = mcpAddCommand(hubUrl, token);

  const copy = (what: 'token' | 'command'): void => {
    copyText(what === 'token' ? token : command).then((ok) => setCopied(ok ? what : null));
  };

  const field = (value: string, which: 'token' | 'command'): React.ReactElement => (
    <div style={{ display: 'flex', gap: 'var(--cp-sp-3)', alignItems: 'flex-start' }}>
      <textarea
        readOnly
        className="cp-input cp-code"
        rows={which === 'command' ? 4 : 2}
        style={{ flex: 1, height: 'auto', padding: 'var(--cp-sp-3)', resize: 'none' }}
        value={value}
        onFocus={(event) => event.currentTarget.select()}
      />
      <button type="button" className="cp-btn cp-btn--ghost" onClick={() => copy(which)}>
        {copied === which ? t('COMMON.COPIED') : t('COMMON.COPY')}
      </button>
    </div>
  );

  return (
    <Modal
      size="lg"
      onClose={onClose}
      header={<div style={{ fontSize: 14, fontWeight: 600 }}>{t('DOCS.TOKEN_TITLE', { name: writerName })}</div>}
      footer={
        <button
          type="button"
          className="cp-btn cp-btn--primary"
          style={{ marginLeft: 'auto' }}
          onClick={onClose}
        >
          {t('DOCS.TOKEN_DONE')}
        </button>
      }
    >
      <div className="cp-banner cp-banner--warning" style={{ marginBottom: 'var(--cp-sp-4)' }}>
        {t('DOCS.TOKEN_WARNING')}
      </div>
      <div style={{ display: 'grid', gap: 'var(--cp-sp-4)' }}>
        <div style={{ display: 'grid', gap: 4 }}>
          <strong style={{ fontSize: 12 }}>{t('DOCS.TOKEN_LABEL')}</strong>
          {field(token, 'token')}
        </div>
        <div style={{ display: 'grid', gap: 4 }}>
          <strong style={{ fontSize: 12 }}>{t('DOCS.TOKEN_COMMAND')}</strong>
          <span style={{ fontSize: 'var(--cp-fs-small)', color: 'var(--cp-text-secondary)' }}>
            {t('DOCS.TOKEN_COMMAND_HINT')}
          </span>
          {field(command, 'command')}
        </div>
      </div>
    </Modal>
  );
}
