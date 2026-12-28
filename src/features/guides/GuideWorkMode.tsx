import { useTranslation } from 'react-i18next';
import { EmptyState } from '@/components/common/EmptyState';
import { formatDateTime } from '@/utils/format';
import type { Environment } from '@/types/api';
import type { GuideDetail } from '@/types/guides';
import { guideHref } from './guideReading';
import { GuideActions } from './GuideActions';
import { GuideRevisionsSummary, GuideStatus } from './GuideStatus';
import { GuideValidity } from './GuideValidity';
import './guides.css';
import { ManualAreaNav } from './ManualAreaNav';

interface GuideWorkModeProps {
  guide: GuideDetail;
  env: Environment;
  isLoading: boolean;
  onReload: () => void;
}

/** DUMB — modo de trabajo de una guía: vigencia, revisiones, acciones y bitácora (quien la mantiene). */
export function GuideWorkMode({ guide, env, isLoading, onReload }: GuideWorkModeProps): React.ReactElement {
  const { t } = useTranslation();
  const slug = guide.slug;
  const service = guide.service;

  return (
    <section className="guide-page">
      <ManualAreaNav env={env} active="manuals" service={service} />
      <header>
        <a className="hub-link-button" href={guideHref(env, service, slug)}>{t('UX.GUIDE_BACK_TO_READING')}</a>
        <h1>{guide.title || slug}</h1>
        <GuideStatus guide={guide} />
        <GuideRevisionsSummary guide={guide} draftValid={guide.draft_review
          ? guide.draft_review.problems.length === 0 : guide.draft_valid} />
      </header>
      {(guide.published_revision ?? guide.draft_revision) != null && <div className="hub-read-actions"><a className="cp-btn cp-btn--primary" href={guideHref(env, service, slug, (guide.published_revision ?? guide.draft_revision)!)}>{t(guide.published_revision != null ? 'UX.READ_MANUAL' : 'UX.REVIEW_DRAFT')}</a></div>}
      <GuideValidity detail={guide.vigencia_detalle} />
      <Revisions guide={guide} env={env} />
      <details className="cp-card guide-panel"><summary>{t('UX.MANUAL_ACTIONS')}</summary><GuideActions guide={guide} env={env} isLoading={isLoading} onReload={onReload} /></details>
      <Events events={guide.events} />
    </section>
  );
}

function Revisions({ guide, env }: { guide: GuideDetail; env: Environment }): React.ReactElement {
  const { t } = useTranslation();
  return (
    <section className="cp-card guide-panel">
      <h2>{t('GUIDES.REVISIONS')}</h2>
      {guide.revisions.length ? (
        <ul className="guide-list-items">
          {guide.revisions.map((revision) => (
            <li key={revision.number} className="guide-list-item">
              <a className="guide-link" href={guideHref(env, guide.service, guide.slug, revision.number)}>
                {t('GUIDES.REVISION', { number: revision.number })} · {revision.title || guide.title}
              </a>
              <ul className="guide-inline-list">
                <li>{t(`GUIDES.ORIGIN.${revision.origin}`)}</li>
                {revision.author ? <li>{revision.author}</li> : null}
                <li>{formatDateTime(revision.created_at)}</li>
                <li>{t(revisionValid(guide, revision) ? 'GUIDES.REVISION_VALID' : 'GUIDES.REVISION_INVALID')}</li>
                {revision.template ? <li><code>{revision.template.slug}</code> v{revision.template.version}</li> : null}
              </ul>
            </li>
          ))}
        </ul>
      ) : <EmptyState compact icon="history" title={t('GUIDES.NO_REVISIONS')} />}
    </section>
  );
}

function revisionValid(guide: GuideDetail, revision: GuideDetail['revisions'][number]): boolean {
  if (revision.number === guide.draft_revision && guide.draft_review) {
    return guide.draft_review.problems.length === 0;
  }
  return revision.number === guide.published_revision || revision.valid;
}

function Events({ events }: { events: GuideDetail['events'] }): React.ReactElement {
  const { t } = useTranslation();
  return (
    <section className="cp-card guide-panel">
      <h2>{t('GUIDES.EVENTS')}</h2>
      {events.length ? (
        <ol className="guide-list-items">
          {events.map((event) => (
            <li key={event.id} className="guide-list-item">
              <strong>{t(event.kind === 'confirm' && event.origin === 'mcp'
                ? 'GUIDES.AGENT_CONFIRMED' : `GUIDES.EVENT.${event.kind}`)}</strong>
              <ul className="guide-inline-list">
                <li>{t(`GUIDES.ORIGIN.${event.origin}`)}</li>
                {event.by ? <li>{event.by}</li> : null}
                <li>{formatDateTime(event.at)}</li>
                {event.revision !== null ? <li>{t('GUIDES.REVISION', { number: event.revision })}</li> : null}
              </ul>
              {event.comment ? <p>{event.comment}</p> : null}
            </li>
          ))}
        </ol>
      ) : <EmptyState compact icon="history" title={t('GUIDES.NO_EVENTS')} />}
    </section>
  );
}
