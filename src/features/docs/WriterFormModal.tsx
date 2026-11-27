/** Registrar a un escritor del MCP, o cambiar sus datos y servicios. */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ApiError } from '@/api/client';
import { createWriter, updateWriter } from '@/api/docs.api';
import { Modal } from '@/components/common/Modal';
import type { McpWriter, McpWriterSecret, ServiceSummary } from '@/types/api';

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
  const [chosen, setChosen] = useState<string[]>(writer?.services ?? []);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const canSave = name.trim() !== '' && chosen.length > 0 && !isSaving;

  const toggle = (slug: string): void =>
    setChosen((current) =>
      current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug],
    );

  const save = (): void => {
    setIsSaving(true);
    setError('');
    const input = { name: name.trim(), github_login: login.trim(), services: chosen };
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
      onClose={onClose}
      header={
        <div style={{ fontSize: 14, fontWeight: 600 }}>
          {t(writer ? 'DOCS.WRITER_EDIT' : 'DOCS.WRITER_NEW')}
        </div>
      }
      footer={
        <>
          <button type="button" className="cp-btn cp-btn--ghost" onClick={onClose}>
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
          <span style={{ fontSize: 11, color: 'var(--cp-text-secondary)' }}>
            {t('DOCS.WRITER_GITHUB_HINT')}
          </span>
        </label>
        <fieldset style={{ border: 0, padding: 0, margin: 0, display: 'grid', gap: 4 }}>
          <legend style={{ fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
            {t('DOCS.WRITER_SERVICES')}
          </legend>
          <span style={{ fontSize: 11, color: 'var(--cp-text-secondary)' }}>
            {t('DOCS.WRITER_SERVICES_HINT')}
          </span>
          <div style={{ maxHeight: 200, overflowY: 'auto', display: 'grid', gap: 2 }}>
            {services.map((service) => (
              <label
                key={service.reg_slug}
                style={{ display: 'flex', gap: 'var(--cp-sp-3)', fontSize: 12, alignItems: 'center' }}
              >
                <input
                  type="checkbox"
                  checked={chosen.includes(service.reg_slug)}
                  onChange={() => toggle(service.reg_slug)}
                />
                <span>{service.reg_name || service.reg_slug}</span>
                <span className="cp-code" style={{ color: 'var(--cp-text-secondary)' }}>
                  {service.reg_slug}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        {error ? (
          <div className="cp-banner cp-banner--error" role="alert">
            {error}
          </div>
        ) : null}
      </div>
    </Modal>
  );
}
