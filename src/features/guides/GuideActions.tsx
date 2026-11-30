import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { guidePdfUrl } from '@/api/guides.api';
import { useHub } from '@/features/shell/HubContext';
import type { Environment } from '@/types/api';
import type { GuideDetail } from '@/types/guides';
import { guideActionBlocks, type GuideAction } from '@/utils/guideActions';
import { canDocumentService } from '@/utils/permissions';
import { GuideActionDialog } from './GuideActionDialog';
import { guideHref } from './guideReading';

const actions: readonly GuideAction[] = ['publish', 'upload', 'discard', 'pending', 'confirm', 'obsolete', 'pdf'];

interface GuideActionsProps {
  guide: GuideDetail;
  env: Environment;
  isLoading: boolean;
  onReload: () => void;
}

export function GuideActions({ guide, env, isLoading, onReload }: GuideActionsProps): React.ReactElement {
  const { t } = useTranslation();
  const { me } = useHub();
  const headingId = useId();
  const [dialog, setDialog] = useState<Exclude<GuideAction, 'pdf'> | null>(null);
  const [unexpectedCapture, setUnexpectedCapture] = useState('');
  const canDocument = canDocumentService(me, guide.service);
  const blocked = guideActionBlocks(guide, canDocument, isLoading);

  const finish = (asset?: string): void => {
    setUnexpectedCapture(asset && !guide.draft_review?.missing_assets.includes(asset) ? asset : '');
    setDialog(null);
    onReload();
  };

  return (
    <section className="cp-card guide-panel" aria-labelledby={headingId}>
      <div className="guide-list-heading">
        <h2 id={headingId}>{t('GUIDES.ACTIONS.TITLE')}</h2>
        {guide.draft_revision !== null ? (
          <a className="guide-link" href={guideHref(env, guide.service, guide.slug, guide.draft_revision)}>
            {t('GUIDES.ACTIONS.PREVIEW_DRAFT', { number: guide.draft_revision })}
          </a>
        ) : null}
      </div>
      {!canDocument ? (
        <p id={`${headingId}-permission`} className="guide-muted">{t('GUIDES.ACTIONS.BLOCK.PERMISSION')}</p>
      ) : null}
      <ul className="guide-action-list">
        {actions.map((action) => {
          const reason = blocked[action];
          const reasonId = reason === 'PERMISSION' ? `${headingId}-permission` : `${headingId}-${action}`;
          const label = t(`GUIDES.ACTIONS.LABEL.${action}`);
          const className = `cp-btn cp-btn--${action === 'publish' ? 'primary' : 'ghost'}`;
          return (
            <li key={action}>
              {action === 'pdf' && !reason ? (
                <a className={className} href={guidePdfUrl(guide.id)}>{label}</a>
              ) : (
                <button type="button" className={className} disabled={!!reason}
                  aria-describedby={reason ? reasonId : undefined} onClick={() => {
                    if (action !== 'pdf') {
                      setUnexpectedCapture('');
                      setDialog(action);
                    }
                  }}>
                  {label}
                </button>
              )}
              {reason && reason !== 'PERMISSION' ? (
                <span className="guide-muted" id={reasonId}>{t(`GUIDES.ACTIONS.BLOCK.${reason}`)}</span>
              ) : null}
            </li>
          );
        })}
      </ul>
      {guide.status !== 'obsolete' && guide.draft_review?.problems.length ? (
        <div className="guide-issues">
          <h3>{t('GUIDES.PREVIEW_PROBLEMS')}</h3>
          <ul>{guide.draft_review.problems.map((problem, index) => <li key={index}>{problem}</li>)}</ul>
        </div>
      ) : null}
      {unexpectedCapture ? (
        <p role="status">{t('GUIDES.ACTIONS.UPLOAD_UNMATCHED')} <code>{unexpectedCapture}</code></p>
      ) : null}
      {dialog ? (
        <GuideActionDialog action={dialog} guide={guide} disabled={!!blocked[dialog]}
          onClose={() => setDialog(null)} onDone={finish} onRefresh={() => finish()} />
      ) : null}
    </section>
  );
}
