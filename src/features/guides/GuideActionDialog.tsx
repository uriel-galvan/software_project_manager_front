import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { confirmGuide, discardDraft, markGuidePending, markObsolete, publishGuide, uploadAsset } from '@/api/guides.api';
import { ApiErrorBanner } from '@/components/common/ApiErrorBanner';
import { Modal } from '@/components/common/Modal';
import { useMutation } from '@/hooks/useMutation';
import type { AssetUploaded, GuideDetail } from '@/types/guides';
import {
  GUIDE_ALT_MAX, GUIDE_CAPTURE_TYPES, GUIDE_COMMENT_MAX, guideCaptureError, guideReasonMinimum,
  isGuideChecklistComplete, isGuideReasonValid, reviewedGuideChanges, type GuideAction,
} from '@/utils/guideActions';

interface GuideActionDialogProps {
  action: Exclude<GuideAction, 'pdf'>;
  guide: GuideDetail;
  disabled: boolean;
  onClose: () => void;
  onDone: (asset?: string) => void;
  onRefresh: () => void;
}

export function GuideActionDialog({
  action, guide, disabled, onClose, onDone, onRefresh,
}: GuideActionDialogProps): React.ReactElement {
  const { t } = useTranslation();
  const [text, setText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [checked, setChecked] = useState<ReadonlySet<string>>(() => new Set());
  const minimum = action === 'confirm' || action === 'pending' || action === 'obsolete'
    ? guideReasonMinimum(action) : 0;
  const fileError = file ? guideCaptureError(file) : null;
  const valid = action === 'publish' ? isGuideChecklistComplete(guide.checklist, checked)
    : action === 'upload' ? file !== null && fileError === null
    : minimum === 0 || isGuideReasonValid(text, minimum);

  const mutation = useMutation(async (): Promise<GuideDetail | AssetUploaded> => {
    const value = text.trim();
    const revision = guide.draft_revision ?? undefined;
    switch (action) {
      case 'publish':
        return publishGuide(guide.id, Object.fromEntries(guide.checklist.map(({ key }) => [key, checked.has(key)])),
          value, revision);
      case 'discard': return discardDraft(guide.id, value, revision);
      case 'obsolete': return markObsolete(guide.id, value);
      case 'pending': return markGuidePending(guide.id, value);
      case 'confirm': return confirmGuide(guide.id, value, reviewedGuideChanges(guide.vigencia_detalle.causes));
      case 'upload': {
        if (!file || fileError) throw new Error('No se seleccionó una captura válida.');
        return uploadAsset(guide.id, file, value);
      }
    }
  });

  const close = (): void => {
    if (!mutation.isRunning) onClose();
  };

  const submit = async (): Promise<void> => {
    if (!valid || disabled || mutation.isRunning) return;
    const result = await mutation.run();
    if (result) onDone('asset' in result ? result.asset : undefined);
  };

  const label = t(`GUIDES.ACTIONS.LABEL.${action}`);
  return (
    <Modal onClose={close} ariaLabel={label} header={<strong>{label}</strong>}
      footer={(
        <>
          <button type="button" className="cp-btn cp-btn--ghost" disabled={mutation.isRunning}
            onClick={close}>{t('DOCS.CANCEL')}</button>
          {mutation.error?.status === 409 ? (
            <button type="button" className="cp-btn cp-btn--ghost" onClick={onRefresh}>
              {t('GUIDES.ACTIONS.REFRESH')}
            </button>
          ) : null}
          <button type="button" className="cp-btn cp-btn--primary"
            disabled={!valid || disabled || mutation.isRunning || mutation.error?.status === 409}
            onClick={() => void submit()}>
            {t(mutation.isRunning ? 'GUIDES.ACTIONS.SAVING' : `GUIDES.ACTIONS.LABEL.${action}`)}
          </button>
        </>
      )}>
      <div className="guide-dialog-fields">
        <p>{t(`GUIDES.ACTIONS.BODY.${action}`, { number: guide.draft_revision })}</p>
        {action === 'publish' ? (
          <fieldset className="guide-checklist" disabled={mutation.isRunning}>
            <legend>{t('GUIDES.ACTIONS.CHECKLIST')}</legend>
            {guide.checklist.length ? guide.checklist.map(({ key, label }) => (
              <label key={key}>
                <input type="checkbox" checked={checked.has(key)} onChange={(event) => {
                  const next = new Set(checked);
                  if (event.target.checked) next.add(key);
                  else next.delete(key);
                  setChecked(next);
                }} />
                <span>{label}</span>
              </label>
            )) : <p>{t('GUIDES.ACTIONS.NO_CHECKLIST')}</p>}
          </fieldset>
        ) : null}
        {action === 'upload' ? (
          <>
            <ul className="guide-missing-captures">
              {guide.draft_review?.missing_assets.map((asset) => <li key={asset}><code>{asset}</code></li>)}
            </ul>
            <label className="guide-field">
              {t('GUIDES.ACTIONS.FILE')}
              <input type="file" accept={GUIDE_CAPTURE_TYPES.join(',')} disabled={mutation.isRunning}
                onChange={(event) => {
                  setFile(event.target.files?.[0] ?? null);
                  mutation.reset();
                }} />
            </label>
            {fileError ? <p role="alert">{t(`GUIDES.ACTIONS.FILE_ERROR.${fileError}`)}</p> : null}
          </>
        ) : null}
        <label className="guide-field">
          {t(action === 'upload' ? 'GUIDES.ACTIONS.ALT' : minimum ? 'GUIDES.ACTIONS.REASON' : 'GUIDES.ACTIONS.COMMENT')}
          <textarea className="cp-input" rows={3} disabled={mutation.isRunning}
            maxLength={action === 'upload' ? GUIDE_ALT_MAX : GUIDE_COMMENT_MAX}
            value={text} onChange={(event) => setText(event.target.value)} />
          {minimum ? <span className="guide-muted">{t('GUIDES.ACTIONS.REASON_HINT', { min: minimum })}</span> : null}
        </label>
        {mutation.error ? <ApiErrorBanner error={mutation.error} /> : null}
      </div>
    </Modal>
  );
}
