/** Publicar el borrador: las casillas llegan del hub (`checklist`) y deben marcarse todas. */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ApiError } from '@/api/client';
import { publishGuide } from '@/api/guides.api';
import { Modal } from '@/components/common/Modal';
import { allChecked, emptyChecklist, publishPayload, type ChecklistState } from '@/utils/guides';
import { ReasonsBanner } from './ReasonsBanner';
import type { GuideDetail } from '@/types/api';

interface PublishModalProps {
  guide: GuideDetail;
  onClose: () => void;
  onPublished: (guide: GuideDetail) => void;
}

export function PublishModal({
  guide,
  onClose,
  onPublished,
}: PublishModalProps): React.ReactElement {
  const { t } = useTranslation();
  const [state, setState] = useState<ChecklistState>(() => emptyChecklist(guide.checklist));
  const [comment, setComment] = useState<string>('');
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [error, setError] = useState<ApiError | null>(null);

  const canSubmit = allChecked(guide.checklist, state) && !isSaving;

  const submit = (): void => {
    setIsSaving(true);
    setError(null);
    publishGuide(guide.id, publishPayload(guide.checklist, state, comment))
      .then(onPublished)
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
          {t('GUIDES.PUBLISH_TITLE', { title: guide.title })}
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
            {t('GUIDES.PUBLISH_SUBMIT', { revision: guide.draft_revision ?? '' })}
          </button>
        </>
      }
    >
      <div style={{ display: 'grid', gap: 'var(--cp-sp-4)', fontSize: 12 }}>
        <div>{t('GUIDES.PUBLISH_BODY')}</div>

        <fieldset style={{ border: 0, padding: 0, margin: 0, display: 'grid', gap: 8 }}>
          <legend style={{ fontWeight: 600, marginBottom: 6 }}>{t('GUIDES.CHECKLIST')}</legend>
          {guide.checklist.map((item) => (
            <label
              key={item.key}
              style={{
                display: 'flex',
                gap: 'var(--cp-sp-3)',
                alignItems: 'flex-start',
                lineHeight: 1.5,
              }}
            >
              <input
                type="checkbox"
                style={{ marginTop: 3 }}
                checked={state[item.key] === true}
                onChange={(event) =>
                  setState((current) => ({ ...current, [item.key]: event.target.checked }))
                }
              />
              <span>{item.label}</span>
            </label>
          ))}
        </fieldset>

        <label style={{ display: 'grid', gap: 4 }}>
          <span style={{ fontWeight: 600 }}>{t('GUIDES.COMMENT')}</span>
          <textarea
            className="cp-input"
            rows={3}
            maxLength={1000}
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            style={{ height: 'auto', padding: 'var(--cp-sp-3)', resize: 'vertical' }}
          />
          <span style={{ fontSize: 11, color: 'var(--cp-text-secondary)' }}>
            {t('GUIDES.COMMENT_HINT')}
          </span>
        </label>

        {error ? <ReasonsBanner error={error} /> : null}
      </div>
    </Modal>
  );
}
