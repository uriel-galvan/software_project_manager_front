/** Registrar a un escritor del MCP, o cambiar sus datos y servicios. */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ApiError } from '@/api/client';
import { createWriter, updateWriter } from '@/api/docs.api';
import { useConfirmClose } from '@/hooks/useConfirmClose';
import { Modal } from '@/components/common/Modal';
import type { McpWriter, McpWriterSecret, ServiceSummary } from '@/types/api';
import { levelsOf, splitLevels, WriterServiceLevels, type WriterLevels } from './WriterServiceLevels';

interface WriterFormModalProps {
  /** `undefined` = alta. */
  writer?: McpWriter;
  /** Los servicios que quien edita puede administrar. */
  services: ServiceSummary[];
  onClose: () => void;
  /** Alta: trae el token. Edición: solo el escritor actualizado. */
  onSaved: (saved: McpWriter | McpWriterSecret) => void;
}

export function WriterFormModal({
  writer,
  services,
  onClose,
  onSaved,
}: WriterFormModalProps): React.ReactElement {
  const { t } = useTranslation();
  const [name, setName] = useState<string>(writer?.regd16_name ?? '');
  const [login, setLogin] = useState<string>(writer?.regd16_github_login ?? '');
  const [levels, setLevels] = useState<WriterLevels>(() => levelsOf(writer));
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const isDirty = name !== (writer?.regd16_name || '') || login !== (writer?.regd16_github_login || '') || JSON.stringify(splitLevels(levels)) !== JSON.stringify(splitLevels(levelsOf(writer)));
  const requestClose = useConfirmClose(onClose, isDirty);
  const close = (): void => { if (!isSaving) requestClose(); };
  const split = splitLevels(levels);
  const hasAccess = split.services.length + split.read_services.length > 0;
  const canSave = name.trim() !== '' && hasAccess && !isSaving;


  const save = (): void => {
    setIsSaving(true);
    setError('');
    const input = { name: name.trim(), github_login: login.trim(), ...split };
    const request = writer
      ? updateWriter(writer.regd16_index, input)
      : createWriter(input);
    request
      .then(onSaved)
      .catch((cause: unknown) =>
        setError(cause instanceof ApiError ? cause.message : String(cause)),
      )
      .finally(() => setIsSaving(false));
  };

  return (
    <Modal
      onClose={close}
      header={
        <div style={{ fontSize: 14, fontWeight: 600 }}>
          {t(writer ? 'DOCS.WRITER_EDIT' : 'DOCS.WRITER_NEW')}
        </div>
      }
      footer={
        <>
          <button type="button" className="cp-btn cp-btn--ghost" onClick={close}>
            {t('DOCS.CANCEL')}
          </button>
          <button
            type="button"
            className="cp-btn cp-btn--primary"
            style={{ marginLeft: 'auto' }}
            disabled={!canSave}
            onClick={save}
          >
            {t(writer ? 'DOCS.SAVE' : 'DOCS.REGISTER')}
          </button>
        </>
      }
    >
      <div style={{ display: 'grid', gap: 'var(--cp-sp-4)' }}>
        <label style={{ display: 'grid', gap: 4, fontSize: 12 }}>
          <span style={{ fontWeight: 600 }}>{t('DOCS.WRITER_NAME')}</span>
          <input
            className="cp-input"
            value={name}
            maxLength={120}
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        <label style={{ display: 'grid', gap: 4, fontSize: 12 }}>
          <span style={{ fontWeight: 600 }}>{t('DOCS.WRITER_GITHUB')}</span>
          <input
            className="cp-input"
            value={login}
            maxLength={100}
            placeholder="octocat"
            onChange={(event) => setLogin(event.target.value)}
          />
          <span style={{ fontSize: 'var(--cp-fs-small)', color: 'var(--cp-text-secondary)' }}>
            {t('DOCS.WRITER_GITHUB_HINT')}
          </span>
        </label>
        <WriterServiceLevels
          services={services}
          levels={levels}
          onChange={(slug, level) => setLevels((current) => ({ ...current, [slug]: level }))}
        />
        {error ? (
          <div className="cp-banner cp-banner--error" role="alert">
            {error}
          </div>
        ) : null}
      </div>
    </Modal>
  );
}
