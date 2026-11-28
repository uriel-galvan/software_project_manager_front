/** Descartar el borrador (comentario opcional) o marcar la guía obsoleta (motivo de al menos 10 caracteres). */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ApiError } from '@/api/client';
import { discardDraft, markObsolete } from '@/api/guides.api';
import { Modal } from '@/components/common/Modal';
import { MIN_OBSOLETE_REASON, isObsoleteReasonValid } from '@/utils/guides';
import { ReasonsBanner } from './ReasonsBanner';
import type { GuideDetail } from '@/types/api';

export type ConfirmKind = 'discard' | 'obsolete';

interface ConfirmGuideModalProps {
  kind: ConfirmKind;
  guide: GuideDetail;
  onClose: () => void;
  onDone: (guide: GuideDetail) => void;
}

export function ConfirmGuideModal({
  kind,
  guide,
  onClose,
  onDone,
}: ConfirmGuideModalProps): React.ReactElement {
  const { t } = useTranslation();
  const [text, setText] = useState<string>('');
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [error, setError] = useState<ApiError | null>(null);

  const isObsolete = kind === 'obsolete';
  const canSubmit = !isSaving && (!isObsolete || isObsoleteReasonValid(text));

  const submit = (): void => {
    setIsSaving(true);
    setError(null);
    const request = isObsolete
      ? markObsolete(guide.id, text.trim())
      : discardDraft(guide.id, text.trim());
    request.then(onDone).catch((cause: unknown) => {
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
          {t(isObsolete ? 'GUIDES.OBSOLETE_TITLE' : 'GUIDES.DISCARD_TITLE', { title: guide.title })}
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
            {t(isObsolete ? 'GUIDES.OBSOLETE_SUBMIT' : 'GUIDES.DISCARD_SUBMIT')}
          </button>
        </>
      }
    >
      <div style={{ display: 'grid', gap: 'var(--cp-sp-4)', fontSize: 12 }}>
        <div>
          {t(isObsolete ? 'GUIDES.OBSOLETE_BODY' : 'GUIDES.DISCARD_BODY', {
            revision: guide.draft_revision ?? '',
          })}
        </div>
        <label style={{ display: 'grid', gap: 4 }}>
          <span style={{ fontWeight: 600 }}>
            {t(isObsolete ? 'GUIDES.OBSOLETE_REASON' : 'GUIDES.COMMENT')}
          </span>
          <textarea
            className="cp-input"
            rows={3}
            maxLength={1000}
            value={text}
            onChange={(event) => setText(event.target.value)}
            style={{ height: 'auto', padding: 'var(--cp-sp-3)', resize: 'vertical' }}
          />
          <span style={{ fontSize: 11, color: 'var(--cp-text-secondary)' }}>
            {isObsolete
              ? t('GUIDES.OBSOLETE_REASON_HINT', { min: MIN_OBSOLETE_REASON })
              : t('GUIDES.COMMENT_HINT')}
          </span>
        </label>
        {error ? <ReasonsBanner error={error} /> : null}
      </div>
    </Modal>
  );
}
