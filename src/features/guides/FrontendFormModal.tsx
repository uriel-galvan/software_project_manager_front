/** Registrar un servicio como frontend: su framework y los backends que consume. */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ApiError } from '@/api/client';
import { saveFrontend } from '@/api/guides.api';
import { Modal } from '@/components/common/Modal';
import { FRONTEND_FRAMEWORKS, backendCandidates, toggleBackend } from '@/utils/guides';
import { ReasonsBanner } from './ReasonsBanner';
import type { FrontendFramework, FrontendInfo, ServiceSummary } from '@/types/api';

interface FrontendFormModalProps {
  slug: string;
  /** `null` = todavía no está registrado como frontend. */
  current: FrontendInfo | null;
  services: ServiceSummary[];
  onClose: () => void;
  onSaved: (info: FrontendInfo) => void;
}

export function FrontendFormModal({
  slug,
  current,
  services,
  onClose,
  onSaved,
}: FrontendFormModalProps): React.ReactElement {
  const { t } = useTranslation();
  const [framework, setFramework] = useState<FrontendFramework>(current?.framework ?? 'angular');
  const [backends, setBackends] = useState<string[]>(current?.backends ?? []);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [error, setError] = useState<ApiError | null>(null);

  const candidates = backendCandidates(services, slug);

  const save = (): void => {
    setIsSaving(true);
    setError(null);
    saveFrontend(slug, { framework, backends })
      .then(onSaved)
      .catch((cause: unknown) => {
        setError(
          cause instanceof ApiError ? cause : new ApiError(String(cause), 0, 'ERRORS.UNKNOWN'),
        );
        setIsSaving(false);
      });
  };

  return (
    <Modal
      onClose={onClose}
      header={
        <div style={{ fontSize: 14, fontWeight: 600 }}>
          {t(current ? 'FRONTEND.EDIT_TITLE' : 'FRONTEND.REGISTER_TITLE')}
        </div>
      }
      footer={
        <>
          <button type="button" className="cp-btn cp-btn--ghost" onClick={onClose}>
            {t('GUIDES.CANCEL')}
          </button>
          <button
            type="button"
            className="cp-btn cp-btn--primary"
            style={{ marginLeft: 'auto' }}
            disabled={isSaving}
            onClick={save}
          >
            {t('FRONTEND.SAVE')}
          </button>
        </>
      }
    >
      <div style={{ display: 'grid', gap: 'var(--cp-sp-4)', fontSize: 12 }}>
        <div>{t('FRONTEND.BODY')}</div>

        <label style={{ display: 'grid', gap: 4 }}>
          <span style={{ fontWeight: 600 }}>{t('FRONTEND.FRAMEWORK')}</span>
          <select
            className="cp-select"
            value={framework}
            onChange={(event) => setFramework(event.target.value as FrontendFramework)}
          >
            {FRONTEND_FRAMEWORKS.map((option) => (
              <option key={option} value={option}>
                {t(`FRONTEND.FRAMEWORK_${option.toUpperCase()}`)}
              </option>
            ))}
          </select>
        </label>

        <fieldset style={{ border: 0, padding: 0, margin: 0, display: 'grid', gap: 4 }}>
          <legend style={{ fontWeight: 600, marginBottom: 4 }}>{t('FRONTEND.BACKENDS')}</legend>
          <span style={{ fontSize: 11, color: 'var(--cp-text-secondary)' }}>
            {t('FRONTEND.BACKENDS_HINT')}
          </span>
          <div style={{ maxHeight: 200, overflowY: 'auto', display: 'grid', gap: 2 }}>
            {candidates.length === 0 ? (
              <span style={{ color: 'var(--cp-text-muted)' }}>{t('FRONTEND.NO_CANDIDATES')}</span>
            ) : null}
            {candidates.map((service) => (
              <label
                key={service.reg_slug}
                style={{ display: 'flex', gap: 'var(--cp-sp-3)', alignItems: 'center' }}
              >
                <input
                  type="checkbox"
                  checked={backends.includes(service.reg_slug)}
                  onChange={() => setBackends((list) => toggleBackend(list, service.reg_slug))}
                />
                <span>{service.reg_name || service.reg_slug}</span>
                <span className="cp-code" style={{ color: 'var(--cp-text-secondary)' }}>
                  {service.reg_slug}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        {error ? <ReasonsBanner error={error} /> : null}
      </div>
    </Modal>
  );
}
