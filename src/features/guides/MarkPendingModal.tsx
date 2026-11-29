/** Marcar pendiente una guía vigente (p. ej. deshacer la reconfirmación de un agente): motivo de al menos 10 caracteres. */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ApiError } from '@/api/client';
import { markGuidePending } from '@/api/guides.api';
import { Modal } from '@/components/common/Modal';
import { MIN_MARK_PENDING_REASON, isMarkPendingReasonValid } from '@/utils/guides';
import { ReasonsBanner } from './ReasonsBanner';
import type { GuideDetail } from '@/types/api';

interface MarkPendingModalProps {
  guide: GuideDetail;
  onClose: () => void;
  onDone: (guide: GuideDetail) => void;
}

export function MarkPendingModal({
  guide,
  onClose,
  onDone,
}: MarkPendingModalProps): React.ReactElement {
  const { t } = useTranslation();
  const [reason, setReason] = useState<string>('');
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [error, setError] = useState<ApiError | null>(null);

  const canSubmit = !isSaving && isMarkPendingReasonValid(reason);

  const submit = (): void => {
    setIsSaving(true);
    setError(null);
    markGuidePending(guide.id, reason.trim())
      .then(onDone)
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
          {t('GUIDES.MARK_PENDING_TITLE', { title: guide.title })}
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
            disabled={!canSubmit}
            onClick={submit}
          >
            {t('GUIDES.MARK_PENDING_SUBMIT')}
          </button>
        </>
      }
    >
      <div style={{ display: 'grid', gap: 'var(--cp-sp-4)', fontSize: 12 }}>
        <div>{t('GUIDES.MARK_PENDING_BODY')}</div>
        <label style={{ display: 'grid', gap: 4 }}>
          <span style={{ fontWeight: 600 }}>{t('GUIDES.OBSOLETE_REASON')}</span>
          <textarea
            className="cp-input"
            rows={3}
            maxLength={1000}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            style={{ height: 'auto', padding: 'var(--cp-sp-3)', resize: 'vertical' }}
          />
          <span style={{ fontSize: 11, color: 'var(--cp-text-secondary)' }}>
            {t('GUIDES.MARK_PENDING_REASON_HINT', { min: MIN_MARK_PENDING_REASON })}{' '}
            <span aria-live="polite">
              {t('GUIDES.REASON_COUNTER', {
                count: reason.trim().length,
                min: MIN_MARK_PENDING_REASON,
              })}
            </span>
          </span>
        </label>
        {error ? <ReasonsBanner error={error} /> : null}
      </div>
    </Modal>
  );
}
