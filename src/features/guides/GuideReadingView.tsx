/** DUMB — lectura de una guía: título, estado en una palabra y el documento, sin la maquinaria de mantenimiento. */
import { useTranslation } from 'react-i18next';
import { fetchRevision, guidePdfUrl } from '@/api/guides.api';
import { ErrorState } from '@/components/common/ErrorState';
import { EmptyState } from '@/components/common/EmptyState';
import { Icon } from '@/components/common/Icon';
import { ServiceRef } from '@/components/common/ServiceRef';
import { TableSkeleton } from '@/components/common/Skeleton';
import { useServiceName } from '@/features/shell/HubContext';
import { useAsync } from '@/hooks/useAsync';
import { routeToHash } from '@/hooks/useHashRoute';
import type { Environment } from '@/types/api';
import type { GuideDetail } from '@/types/guides';
import '@/features/notes/noteReader.css';
import './guides.css';

interface GuideReadingViewProps {
  guide: GuideDetail;
  env: Environment;
  /** Quien puede documentar el servicio ve «Editar guía», que abre el modo de trabajo. */
  canEdit: boolean;
}

export function GuideReadingView({ guide, env, canEdit }: GuideReadingViewProps): React.ReactElement {
  const { t } = useTranslation();
  const serviceName = useServiceName();
  // Se lee la publicada; si todavía no hay, el borrador, avisándolo.
  const number = guide.published_revision ?? guide.draft_revision;
  const isDraft = guide.published_revision === null;
  const revision = useAsync(
    async (signal) => (number === null ? null : fetchRevision(guide.id, number, signal)),
    [guide.id, number],
  );
  const state = guide.vigencia.state;
  const editHref = `#${routeToHash({ env, screen: 'guide', slug: guide.service, guideSlug: guide.slug, search: 'mode=edit' })}`;

  const pdfHref = number !== null && !isDraft ? guidePdfUrl(guide.id) : null;
  const hasActions = pdfHref !== null || canEdit;
  return (
    <section className="guide-page guide-reading">
      <article className="nr" aria-labelledby="guide-title">
        <div className={hasActions ? 'nr-grid nr-grid--rail' : 'nr-grid'}>
          <div className="nr-main">
            <div className="guide-tags">
              <ServiceRef slug={guide.service} name={serviceName(guide.service)} size={18} />
              {state === 'current' || state === 'pending_review' ? (
                <span className={`cp-tag guide-state--${state}`}>{t(`UX.GUIDE_STATE_${state}`)}</span>
              ) : null}
              {isDraft ? <span className="cp-tag">{t('UX.GUIDE_DRAFT_TAG')}</span> : null}
            </div>
            <h1 id="guide-title" className="nr-title">{guide.title || guide.slug}</h1>

            {isDraft && number !== null ? (
              <div className="cp-banner cp-banner--warning">{t('UX.GUIDE_DRAFT_NOTICE')}</div>
            ) : null}

            {number === null ? (
              <EmptyState icon="menu_book" title={t('UX.GUIDE_EMPTY_TITLE')} body={t('UX.GUIDE_EMPTY_BODY')} />
            ) : revision.error ? (
              <ErrorState error={revision.error} onRetry={revision.reload} />
            ) : !revision.data ? (
              <TableSkeleton columns="1fr" rows={5} />
            ) : (
              <iframe
                className="guide-preview guide-reading-body"
                sandbox=""
                referrerPolicy="no-referrer"
                srcDoc={revision.data.html}
                title={guide.title || guide.slug}
              />
            )}
          </div>
          {hasActions ? (
            <aside className="nr-rail" aria-label={t('UX.GUIDE_ACTIONS')}>
              <section>
                <h3>{t('UX.GUIDE_ACTIONS')}</h3>
                <div className="guide-reading-actions">
                  {pdfHref ? (
                    <a className="cp-btn cp-btn--ghost" href={pdfHref}>
                      <Icon name="download" size={16} />
                      {t('UX.GUIDE_DOWNLOAD_PDF')}
                    </a>
                  ) : null}
                  {canEdit ? (
                    <a className="cp-btn cp-btn--ghost" href={editHref}>
                      <Icon name="edit" size={16} />
                      {t('UX.GUIDE_EDIT')}
                    </a>
                  ) : null}
                </div>
              </section>
            </aside>
          ) : null}
        </div>
      </article>
    </section>
  );
}
