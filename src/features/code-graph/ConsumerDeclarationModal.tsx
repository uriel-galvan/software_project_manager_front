/**
 * Dar por completa la lista de frontends que consumen este backend. Lo puede hacer quien escribe en el servicio o un
 * administrador del hub; si no, el hub lo rechaza y se muestra su mensaje.
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ApiError } from '@/api/client';
import { declareConsumers } from '@/api/codegraph.api';
import { Modal } from '@/components/common/Modal';
import { isConfirmReasonValid } from '@/utils/docs';

interface ConsumerDeclarationModalProps {
  slug: string;
  onClose: () => void;
  onSaved: () => void;
}

export function ConsumerDeclarationModal({ slug, onClose, onSaved }: ConsumerDeclarationModalProps): React.ReactElement {
  const { t } = useTranslation();
  const [reason, setReason] = useState<string>('');
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const save = (): void => {
    setIsSaving(true);
    setError('');
    declareConsumers(slug, reason.trim())
      .then(onSaved)
      .catch((cause: unknown) => {
        setError(cause instanceof ApiError ? cause.message : String(cause));
        setIsSaving(false);
      });
  };

  return (
    <Modal
      size="sm"
      onClose={onClose}
      header={<div className="cg-modal-title">{t('CODEGRAPH.CONSUMERS.MODAL_TITLE')}</div>}
      footer={
        <>
          <button type="button" className="cp-btn cp-btn--ghost" onClick={onClose}>{t('DOCS.CANCEL')}</button>
          <button type="button" className="cp-btn cp-btn--primary" data-testid="code-consumers-save"
            disabled={isSaving || !isConfirmReasonValid(reason)} onClick={save}>
            {t('CODEGRAPH.CONSUMERS.SAVE')}
          </button>
        </>
      }
    >
      <div className="cg-role-form">
        <p className="cg-muted">{t('CODEGRAPH.CONSUMERS.HELP')}</p>
        <label>
          {t('CODEGRAPH.CONSUMERS.REASON_LABEL')}
          <textarea rows={3} value={reason} placeholder={t('CODEGRAPH.ROLE_EDIT.REASON_PLACEHOLDER')}
            onChange={(event) => setReason(event.target.value)} data-testid="code-consumers-reason" />
        </label>
        {error ? <p className="cg-error" role="alert">{error}</p> : null}
      </div>
    </Modal>
  );
}
