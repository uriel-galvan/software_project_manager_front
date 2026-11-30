import { useTranslation } from 'react-i18next';
import type { GuideSummary } from '@/types/guides';

export function GuideStatus({ guide }: { guide: GuideSummary }): React.ReactElement {
  const { t } = useTranslation();
  const { state, causes } = guide.vigencia;
  return (
    <div className="guide-tags">
      <span className="cp-tag">{t(`GUIDES.STATUS.${guide.status}`)}</span>
      {state === 'current' || state === 'pending_review' ? (
        <span className={`cp-tag guide-state--${state}`}>{t(`GUIDES.STATUS.${state}`)}</span>
      ) : null}
      {Array.from(new Set(causes)).map((cause) => (
        <span key={cause} className="cp-tag">{t(`GUIDES.CAUSE.${cause}`)}</span>
      ))}
    </div>
  );
}

export function GuideRevisionsSummary({ guide, draftValid = guide.draft_valid }: {
  guide: GuideSummary;
  draftValid?: boolean | null;
}): React.ReactElement {
  const { t } = useTranslation();
  return (
    <ul className="guide-inline-list">
      {guide.template ? <li>{t('GUIDES.TEMPLATE_VALUE', { name: guide.template })}</li> : null}
      {guide.published_revision !== null ? (
        <li>{t('GUIDES.PUBLISHED_REVISION', { number: guide.published_revision })}</li>
      ) : null}
      {guide.draft_revision !== null ? (
        <li>{t('GUIDES.DRAFT_REVISION', { number: guide.draft_revision })}</li>
      ) : null}
      {draftValid !== null ? (
        <li>{t(draftValid ? 'GUIDES.VALID_DRAFT' : 'GUIDES.INVALID_DRAFT')}</li>
      ) : null}
    </ul>
  );
}
