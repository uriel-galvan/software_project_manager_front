/** Editar a una persona: en qué servicios entra y a qué nivel, y si administra el hub. */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { updatePerson } from '@/api/access.api';
import { ApiError } from '@/api/client';
import { Modal } from '@/components/common/Modal';
import { useConfirmClose } from '@/hooks/useConfirmClose';
import type { ServiceSummary } from '@/types/api';
import type { HubPerson } from '@/types/access';
import { PersonServiceLevels } from './PersonServiceLevels';
import { sameLevels, toChoices, toLevels, type LevelChoices } from './personLevels';

interface PersonEditModalProps {
  person: HubPerson;
  services: ServiceSummary[];
  /** La persona que edita: no puede quitarse a sí misma el rol de administradora. */
  isSelf: boolean;
  onClose: () => void;
  onSaved: (saved: HubPerson) => void;
}

export function PersonEditModal({
  person,
  services,
  isSelf,
  onClose,
  onSaved,
}: PersonEditModalProps): React.ReactElement {
  const { t } = useTranslation();
  const [choices, setChoices] = useState<LevelChoices>(() => toChoices(person.levels));
  const [isAdmin, setIsAdmin] = useState<boolean>(person.is_admin);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const isDirty = isAdmin !== person.is_admin || !sameLevels(choices, toChoices(person.levels));
  const requestClose = useConfirmClose(onClose, isDirty);
  const close = (): void => {
    if (!isSaving) requestClose();
  };
  // Quien es administradora por el entorno, o se edita a sí misma, no puede perder el rol aquí.
  const isAdminLocked = person.is_env_admin || (isSelf && person.is_admin);

  const save = (): void => {
    setIsSaving(true);
    setError('');
    updatePerson(person.kcu_index, { is_admin: isAdmin, levels: toLevels(choices) })
      .then(onSaved)
      .catch((cause: unknown) => setError(cause instanceof ApiError ? cause.message : String(cause)))
      .finally(() => setIsSaving(false));
  };

  return (
    <Modal
      onClose={close}
      header={<div style={{ fontSize: 14, fontWeight: 600 }}>{t('ACCESS.EDIT_TITLE', { email: person.email })}</div>}
      footer={
        <>
          <button type="button" className="cp-btn cp-btn--ghost" onClick={close}>
            {t('DOCS.CANCEL')}
          </button>
          <button
            type="button"
            className="cp-btn cp-btn--primary"
            style={{ marginLeft: 'auto' }}
            disabled={!isDirty || isSaving}
            onClick={save}
          >
            {t('DOCS.SAVE')}
          </button>
        </>
      }
    >
      <div style={{ display: 'grid', gap: 'var(--cp-sp-4)' }}>
        <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 12 }}>
          <input
            type="checkbox"
            checked={isAdmin}
            disabled={isAdminLocked || person.status !== 'approved'}
            onChange={(event) => setIsAdmin(event.target.checked)}
          />
          <span>
            <strong>{t('ACCESS.IS_ADMIN')}</strong>{' '}
            <span style={{ color: 'var(--cp-text-secondary)' }}>
              {t(person.is_env_admin ? 'ACCESS.IS_ADMIN_ENV' : 'ACCESS.IS_ADMIN_HINT')}
            </span>
          </span>
        </label>
        {isAdmin ? (
          <p style={{ fontSize: 12, color: 'var(--cp-text-secondary)', margin: 0 }}>{t('ACCESS.ADMIN_SEES_ALL')}</p>
        ) : (
          <PersonServiceLevels
            services={services}
            choices={choices}
            onChange={(slug, choice) => setChoices((current) => ({ ...current, [slug]: choice }))}
          />
        )}
        {error ? (
          <div className="cp-banner cp-banner--error" role="alert">
            {error}
          </div>
        ) : null}
      </div>
    </Modal>
  );
}
