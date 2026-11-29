/** SMART — una guía: estado, acciones, historial de revisiones y bitácora. */
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { Skeleton, TableSkeleton } from '@/components/common/Skeleton';
import { useHub } from '@/features/shell/HubContext';
import { GUIDE_NOT_FOUND, useGuide } from '@/hooks/useGuide';
import { useMe } from '@/hooks/useMe';
import { formatDateTime } from '@/utils/format';
import {
  canDocument,
  defaultRevision,
  eventKey,
  isPendingReview,
  reconfirmation,
  revisionRole,
} from '@/utils/guides';
import { GuideActionsBar } from './GuideActionsBar';
import { GuideStatusBadge, Pill } from './GuideStatusBadge';
import { VigenciaBadges, useCauseText, useReconfirmationDetail } from './VigenciaBadges';
import { VigenciaCauses } from './VigenciaCauses';
import type { GuideDetail, GuideEvent, GuideRevisionSummary } from '@/types/api';

const REVISION_COLUMNS = '60px minmax(0, 2fr) 110px minmax(0, 1.2fr) 90px minmax(0, 1fr) 110px 140px';
const EVENT_COLUMNS = '140px 80px minmax(0, 1fr) 70px minmax(0, 2fr) 140px';

interface GuideDetailPageProps {
  slug: string;
  guideSlug: string;
  onOpenRevision: (revision: number) => void;
  onBackToList: () => void;
  onLabelResolved: (guideSlug: string, label: string) => void;
}

export function GuideDetailPage(props: GuideDetailPageProps): React.ReactElement {
  const { t } = useTranslation();
  const hub = useHub();
  const guide = useGuide(props.slug, props.guideSlug);
  const me = useMe();
  const canWrite = me.data !== null && canDocument(me.data, props.slug);

  const { onLabelResolved, guideSlug } = props;
  const title = guide.data?.title;
  useEffect(() => {
    if (title) onLabelResolved(guideSlug, title);
  }, [title, guideSlug, onLabelResolved]);

  if (guide.error) {
    if (guide.error.i18nKey === GUIDE_NOT_FOUND) {
      return (
        <div style={{ padding: 'var(--cp-sp-5)' }}>
          <EmptyState
            icon="menu_book"
            title={t('GUIDES.NOT_FOUND_TITLE')}
            body={t('GUIDES.NOT_FOUND_BODY', { slug: props.guideSlug })}
            action={
              <button type="button" className="cp-btn cp-btn--primary" onClick={props.onBackToList}>
                {t('GUIDES.BACK_TO_LIST')}
              </button>
            }
          />
        </div>
      );
    }
    return <ErrorState error={guide.error} onRetry={guide.reload} />;
  }

  const detail = guide.data;
  if (!detail) {
    return (
      <div style={{ padding: 'var(--cp-sp-5)', maxWidth: 1180 }}>
        <div style={{ marginBottom: 'var(--cp-sp-4)' }}>
          <Skeleton width={280} height={20} />
        </div>
        <div className="cp-card">
          <TableSkeleton columns="1fr 1fr 1fr" rows={5} />
        </div>
      </div>
    );
  }

  const previewable = defaultRevision(detail, detail.revisions);

  return (
    <div style={{ flex: 1, padding: '20px var(--cp-sp-5) 48px', maxWidth: 1180 }}>
      <div style={{ marginBottom: 'var(--cp-sp-4)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--cp-sp-3)', flexWrap: 'wrap' }}>
          <h1>{detail.title || detail.slug}</h1>
          <GuideStatusBadge status={detail.status} />
          <VigenciaBadges vigencia={detail.vigencia} />
        </div>
        <div style={{ fontSize: 12, color: 'var(--cp-text-secondary)', marginTop: 4, display: 'flex', gap: 'var(--cp-sp-4)', flexWrap: 'wrap' }}>
          <span className="cp-code">{detail.slug}</span>
          <span>
            {detail.published_revision !== null
              ? t('GUIDES.REV_PUBLISHED', { number: detail.published_revision })
              : t('GUIDES.NO_PUBLISHED')}
          </span>
          {detail.draft_revision !== null ? (
            <span>
              {t('GUIDES.REV_DRAFT_LONG', { number: detail.draft_revision })}{' '}
              <Pill
                tone={detail.draft_valid ? 'info' : 'warn'}
                label={t(detail.draft_valid ? 'GUIDES.VALID' : 'GUIDES.INVALID')}
              />
            </span>
          ) : null}
          <span>{t('GUIDES.ASSETS_COUNT', { count: detail.assets })}</span>
          <span>{t('GUIDES.UPDATED_AT', { value: formatDateTime(detail.updated_at) })}</span>
        </div>
      </div>

      {detail.status === 'obsolete' ? (
        <div className="cp-banner cp-banner--warning" style={{ marginBottom: 'var(--cp-sp-4)' }}>
          {t('GUIDES.OBSOLETE_NOTICE')}
        </div>
      ) : null}

      <VigenciaPanel guide={detail} />

      <div style={{ marginBottom: 'var(--cp-sp-5)' }}>
        <div style={{ display: 'flex', gap: 'var(--cp-sp-3)', flexWrap: 'wrap', alignItems: 'flex-start' }}>
          {previewable !== null ? (
            <button
              type="button"
              className="cp-btn cp-btn--ghost"
              onClick={() => props.onOpenRevision(previewable)}
            >
              {t('GUIDES.PREVIEW')}
            </button>
          ) : null}
          <div>
            <GuideActionsBar
              guide={detail}
              canWrite={canWrite}
              onChanged={guide.reload}
              notify={hub.notify}
            />
          </div>
        </div>
      </div>

      <section className="cp-card" style={{ marginBottom: 'var(--cp-sp-5)' }}>
        <div className="cp-card-head">
          <h2 style={{ fontSize: 14 }}>{t('GUIDES.REVISIONS_TITLE')}</h2>
          <span style={{ fontSize: 11, color: 'var(--cp-text-secondary)' }}>
            {t('GUIDES.REVISIONS_HINT')}
          </span>
        </div>
        <div className="cp-thead" style={{ gridTemplateColumns: REVISION_COLUMNS, gap: 'var(--cp-sp-3)' }}>
          <span>#</span>
          <span>{t('GUIDES.COL_TITLE')}</span>
          <span>{t('GUIDES.COL_ROLE')}</span>
          <span>{t('GUIDES.TEMPLATE')}</span>
          <span>{t('GUIDES.COL_ORIGIN')}</span>
          <span>{t('GUIDES.COL_AUTHOR')}</span>
          <span>{t('GUIDES.COL_VALIDITY')}</span>
          <span>{t('GUIDES.COL_DATE')}</span>
        </div>
        {detail.revisions.length === 0 ? (
          <EmptyState compact icon="history" title={t('GUIDES.REVISIONS_EMPTY')} />
        ) : null}
        {detail.revisions.map((revision) => (
          <RevisionRow
            key={revision.number}
            revision={revision}
            role={revisionRole(detail, revision.number)}
            onOpen={() => props.onOpenRevision(revision.number)}
          />
        ))}
      </section>

      <section className="cp-card">
        <div className="cp-card-head">
          <h2 style={{ fontSize: 14 }}>{t('GUIDES.EVENTS_TITLE')}</h2>
          <span style={{ fontSize: 11, color: 'var(--cp-text-secondary)' }}>
            {t('GUIDES.EVENTS_HINT')}
          </span>
        </div>
        <div className="cp-thead" style={{ gridTemplateColumns: EVENT_COLUMNS, gap: 'var(--cp-sp-3)' }}>
          <span>{t('GUIDES.COL_EVENT')}</span>
          <span>{t('GUIDES.COL_REVISION')}</span>
          <span>{t('GUIDES.COL_BY')}</span>
          <span>{t('GUIDES.COL_ORIGIN')}</span>
          <span>{t('GUIDES.COL_COMMENT')}</span>
          <span>{t('GUIDES.COL_DATE')}</span>
        </div>
        {detail.events.length === 0 ? (
          <EmptyState
            compact
            icon="event_note"
            title={t('GUIDES.EVENTS_EMPTY')}
            body={t('GUIDES.EVENTS_EMPTY_BODY')}
          />
        ) : null}
        {detail.events.map((event) => (
          <EventRow key={event.id} event={event} />
        ))}
      </section>
    </div>
  );
}

/** Si la guía está pendiente, qué cambió en cada causa; si una persona o un agente la reconfirmó, con qué motivo. */
function VigenciaPanel({ guide }: { guide: GuideDetail }): React.ReactElement | null {
  const { t } = useTranslation();
  const causeText = useCauseText(guide.vigencia.causes);
  const reconfirmedDetail = useReconfirmationDetail(guide.vigencia);
  const reconfirmed = reconfirmation(guide.vigencia);

  if (isPendingReview(guide)) {
    return (
      <section
        className="cp-banner cp-banner--warning"
        role="status"
        style={{ display: 'grid', gap: 'var(--cp-sp-3)', marginBottom: 'var(--cp-sp-4)' }}
      >
        <div>
          <div style={{ fontWeight: 600 }}>{t('GUIDES.PENDING_TITLE')}</div>
          <div>{t('GUIDES.PENDING_BODY', { causes: causeText })}</div>
        </div>
        <VigenciaCauses causes={guide.vigencia_detalle.causes} />
      </section>
    );
  }
  if (reconfirmed) {
    return (
      <div
        className="cp-banner"
        role="status"
        style={{
          marginBottom: 'var(--cp-sp-4)',
          whiteSpace: 'pre-wrap',
          overflowWrap: 'anywhere',
          background: 'var(--cp-info-surface)',
          border: '1px solid var(--cp-info-border)',
        }}
      >
        <span>
          <strong>
            {reconfirmed.byAgent
              ? t('GUIDES.RECONFIRMED_AGENT')
              : t('GUIDES.RECONFIRMED_BY', { by: reconfirmed.by })}
          </strong>
          <br />
          {reconfirmedDetail}
        </span>
      </div>
    );
  }
  return null;
}

function RevisionRow({
  revision,
  role,
  onOpen,
}: {
  revision: GuideRevisionSummary;
  role: 'published' | 'draft' | null;
  onOpen: () => void;
}): React.ReactElement {
  const { t } = useTranslation();
  return (
    <div
      className="cp-trow cp-trow--clickable"
      role="link"
      tabIndex={0}
      style={{ gridTemplateColumns: REVISION_COLUMNS, gap: 'var(--cp-sp-3)', fontSize: 12 }}
      onClick={onOpen}
      onKeyDown={(event) => {
        if (event.key === 'Enter') onOpen();
      }}
    >
      <span className="cp-code">{revision.number}</span>
      <span className="cp-ellipsis">{revision.title || '—'}</span>
      <span>
        {role ? (
          <Pill
            tone={role === 'published' ? 'ok' : 'info'}
            label={t(role === 'published' ? 'GUIDES.ROLE_PUBLISHED' : 'GUIDES.ROLE_DRAFT')}
          />
        ) : (
          <span style={{ color: 'var(--cp-text-muted)' }}>{t('GUIDES.ROLE_HISTORY')}</span>
        )}
      </span>
      <span className="cp-code cp-ellipsis">
        {revision.template ? `${revision.template.slug} v${revision.template.version}` : '—'}
      </span>
      <span>{t(revision.origin === 'mcp' ? 'GUIDES.ORIGIN_MCP' : 'GUIDES.ORIGIN_WEB')}</span>
      <span className="cp-ellipsis">{revision.author || '—'}</span>
      <span>
        {revision.valid ? (
          <Pill tone="ok" label={t('GUIDES.VALID')} />
        ) : (
          <Pill tone="warn" label={t('GUIDES.ERRORS_COUNT', { count: revision.errors })} />
        )}
      </span>
      <span style={{ color: 'var(--cp-text-secondary)' }}>{formatDateTime(revision.created_at)}</span>
    </div>
  );
}

function EventRow({ event }: { event: GuideEvent }): React.ReactElement {
  const { t } = useTranslation();
  const checked = Object.values(event.checklist).filter(Boolean).length;
  const total = Object.keys(event.checklist).length;
  return (
    <div className="cp-trow" style={{ gridTemplateColumns: EVENT_COLUMNS, gap: 'var(--cp-sp-3)', fontSize: 12 }}>
      <span style={{ fontWeight: 600 }}>{t(eventKey(event.kind))}</span>
      <span className="cp-code">{event.revision !== null ? `#${event.revision}` : '—'}</span>
      <span className="cp-ellipsis">{event.by || '—'}</span>
      <span>{t(event.origin === 'mcp' ? 'GUIDES.ORIGIN_MCP' : 'GUIDES.ORIGIN_WEB')}</span>
      <span style={{ minWidth: 0, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
        {event.comment || <span style={{ color: 'var(--cp-text-muted)' }}>—</span>}
        {total > 0 ? (
          <span style={{ display: 'block', fontSize: 11, color: 'var(--cp-text-secondary)' }}>
            {t('GUIDES.CHECKLIST_DONE', { checked, total })}
          </span>
        ) : null}
      </span>
      <span style={{ color: 'var(--cp-text-secondary)' }}>{formatDateTime(event.at)}</span>
    </div>
  );
}
