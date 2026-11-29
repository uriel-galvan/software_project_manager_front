/** Reconfirmar una guía pendiente: la persona ve el detalle de cada causa y explica qué revisó (mínimo 20 caracteres). */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ApiError } from '@/api/client';
import { confirmGuide } from '@/api/guides.api';
import { Modal } from '@/components/common/Modal';
import { MIN_CONFIRM_REASON, isConfirmReasonValid, reconfirmBlock } from '@/utils/guides';
import { ReasonsBanner } from './ReasonsBanner';
import { VigenciaCauses } from './VigenciaCauses';
import type { GuideDetail } from '@/types/api';

interface ReconfirmModalProps {
  guide: GuideDetail;
  onClose: () => void;
  onDone: (guide: GuideDetail) => void;
}

export function ReconfirmModal({
  guide,
  onClose,
  onDone,
}: ReconfirmModalProps): React.ReactElement {
  const { t } = useTranslation();
  const [reason, setReason] = useState<string>('');
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [error, setError] = useState<ApiError | null>(null);

  const causes = guide.vigencia_detalle.causes;
  const block = reconfirmBlock(causes);
  const canSubmit = !isSaving && block === null && isConfirmReasonValid(reason);

  const submit = (): void => {
    setIsSaving(true);
    setError(null);
    confirmGuide(guide.id, reason.trim())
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
      size="lg"
      onClose={onClose}
      header={
        <div style={{ fontSize: 14, fontWeight: 600 }}>
          {t('GUIDES.RECONFIRM_TITLE', { title: guide.title })}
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
            {t('GUIDES.RECONFIRM_SUBMIT')}
          </button>
        </>
      }
    >
      <div style={{ display: 'grid', gap: 'var(--cp-sp-4)', fontSize: 12 }}>
        <div>{t('GUIDES.RECONFIRM_BODY')}</div>

        <VigenciaCauses causes={causes} />

        {block === 'retired' ? (
          <div className="cp-banner cp-banner--error" role="alert" style={{ display: 'block' }}>
            {t('GUIDES.RECONFIRM_BLOCK_RETIRED')}
          </div>
        ) : null}
        {block === 'nothing_pending' ? (
          <div className="cp-banner cp-banner--warning" role="status" style={{ display: 'block' }}>
            {t('GUIDES.RECONFIRM_BLOCK_NOTHING')}
          </div>
        ) : null}

        <label style={{ display: 'grid', gap: 4 }}>
          <span style={{ fontWeight: 600 }}>{t('GUIDES.RECONFIRM_REASON')}</span>
          <textarea
            className="cp-input"
            rows={3}
            maxLength={1000}
            disabled={block !== null}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            style={{ height: 'auto', padding: 'var(--cp-sp-3)', resize: 'vertical' }}
          />
          <span style={{ fontSize: 11, color: 'var(--cp-text-secondary)' }}>
            {t('GUIDES.RECONFIRM_REASON_HINT', { min: MIN_CONFIRM_REASON })}{' '}
            <span aria-live="polite">
              {t('GUIDES.REASON_COUNTER', { count: reason.trim().length, min: MIN_CONFIRM_REASON })}
            </span>
          </span>
        </label>

        {error ? <ReasonsBanner error={error} /> : null}
      </div>
    </Modal>
  );
}
