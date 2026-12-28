/** «Confirmar vigente»: da por revisada una nota pendiente sin cambiar su texto. Pide qué se revisó. */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ApiError } from '@/api/client';
import { confirmNote } from '@/api/docs.api';
import { Modal } from '@/components/common/Modal';
import { MIN_CONFIRM_REASON, isConfirmReasonValid } from '@/utils/docs';
import type { DocConfirmResult, DocReviewItem } from '@/types/api';

interface ConfirmNoteModalProps {
  service: string;
  item: DocReviewItem;
  onClose: () => void;
  onConfirmed: (result: DocConfirmResult) => void;
}

export function ConfirmNoteModal({
  service,
  item,
  onClose,
  onConfirmed,
}: ConfirmNoteModalProps): React.ReactElement {
  const { t } = useTranslation();
  const [reason, setReason] = useState<string>('');
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const canSave = isConfirmReasonValid(reason) && !isSaving;

  const save = (): void => {
    setIsSaving(true);
    setError('');
    confirmNote(service, item.slug, reason.trim())
      .then(onConfirmed)
      .catch((cause: unknown) => {
        setError(cause instanceof ApiError ? cause.message : String(cause));
        setIsSaving(false);
      });
  };

  return (
    <Modal
      onClose={onClose}
      header={<div style={{ fontSize: 14, fontWeight: 600 }}>{t('DOCS.CONFIRM_TITLE')}</div>}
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
            {t('DOCS.CONFIRM_SUBMIT')}
          </button>
        </>
      }
    >
      <div style={{ display: 'grid', gap: 'var(--cp-sp-4)', fontSize: 12 }}>
        <div>{t('DOCS.CONFIRM_BODY', { note: item.slug })}</div>

        {item.pending_endpoints?.length ? (
          <div>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{t('DOCS.CONFIRM_ENDPOINTS')}</div>
            {item.pending_endpoints.map((endpoint) => (
              <div key={endpoint.id} style={{ padding: '2px 0' }}>
                <span className="cp-code">
                  {endpoint.method} {endpoint.path}
                </span>
                {endpoint.changed_functions.length ? (
                  <span style={{ color: 'var(--cp-text-secondary)' }}>
                    {' · '}
                    {t('DOCS.STATE_FUNCTIONS', { list: endpoint.changed_functions.join(', ') })}
                  </span>
                ) : null}
              </div>
            ))}
          </div>
        ) : null}

        <label style={{ display: 'grid', gap: 4 }}>
          <span style={{ fontWeight: 600 }}>{t('DOCS.CONFIRM_REASON')}</span>
          <textarea
            className="cp-input"
            rows={4}
            maxLength={1000}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            style={{ height: 'auto', padding: 'var(--cp-sp-3)', resize: 'vertical' }}
          />
          <span style={{ fontSize: 'var(--cp-fs-small)', color: 'var(--cp-text-secondary)' }}>
            {t('DOCS.CONFIRM_REASON_HINT', { min: MIN_CONFIRM_REASON })}
          </span>
        </label>

        {error ? (
          <div className="cp-banner cp-banner--error" role="alert">
            {error}
          </div>
        ) : null}
      </div>
    </Modal>
  );
}
