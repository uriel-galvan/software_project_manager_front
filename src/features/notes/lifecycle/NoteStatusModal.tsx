/** Cambiar el estado de una nota con motivo: lo mismo que `cambiar_estado` del MCP, con bitácora. */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ApiError } from '@/api/client';
import { changeNoteStatus } from '@/api/notes.api';
import { Modal } from '@/components/common/Modal';
import { MIN_CONFIRM_REASON, isConfirmReasonValid } from '@/utils/docs';
import { asksForReplacement } from '@/utils/noteLifecycle';
import type { NoteAction, NoteStatusChangeResult } from '@/types/notes';

interface NoteStatusModalProps {
  service: string;
  note: string;
  action: NoteAction;
  /** Con `restaurar-version`: la versión que se trae. */
  version?: number | null;
  onClose: () => void;
  onChanged: (result: NoteStatusChangeResult) => void;
}

export function NoteStatusModal({
  service,
  note,
  action,
  version = null,
  onClose,
  onChanged,
}: NoteStatusModalProps): React.ReactElement {
  const { t } = useTranslation();
  const [reason, setReason] = useState<string>('');
  const [replacedBy, setReplacedBy] = useState<string>('');
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const canSave = isConfirmReasonValid(reason) && !isSaving;

  const save = (): void => {
    setIsSaving(true);
    setError('');
    changeNoteStatus(service, note, action, reason.trim(), replacedBy.trim(), version)
      .then(onChanged)
      .catch((cause: unknown) => {
        setError(cause instanceof ApiError ? cause.message : String(cause));
        setIsSaving(false);
      });
  };

  return (
    <Modal
      onClose={onClose}
      header={<div className="note-modal__title">{t(`NOTES.LIFECYCLE.ACTION.${action}`)}</div>}
      footer={
        <>
          <button type="button" className="cp-btn cp-btn--ghost" onClick={onClose}>
            {t('DOCS.CANCEL')}
          </button>
          <button type="button" className="cp-btn cp-btn--primary note-modal__submit" disabled={!canSave} onClick={save}>
            {t('NOTES.LIFECYCLE.SUBMIT')}
          </button>
        </>
      }
    >
      <div className="note-modal">
        <div>{t(`NOTES.LIFECYCLE.EXPLAIN.${action}`, { note, version })}</div>

        <label className="note-modal__field">
          <span>{t('NOTES.LIFECYCLE.REASON')}</span>
          <textarea
            className="cp-input note-modal__textarea"
            rows={4}
            maxLength={1000}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
          />
          <span className="note-muted">{t('DOCS.CONFIRM_REASON_HINT', { min: MIN_CONFIRM_REASON })}</span>
        </label>

        {asksForReplacement(action) ? (
          <label className="note-modal__field">
            <span>{t('NOTES.LIFECYCLE.REPLACED_BY_FIELD')}</span>
            <input
              className="cp-input"
              maxLength={300}
              value={replacedBy}
              placeholder={t('NOTES.LIFECYCLE.REPLACED_BY_HINT')}
              onChange={(event) => setReplacedBy(event.target.value)}
            />
          </label>
        ) : null}

        {error ? (
          <div className="cp-banner cp-banner--error" role="alert">
            {error}
          </div>
        ) : null}
      </div>
    </Modal>
  );
}
