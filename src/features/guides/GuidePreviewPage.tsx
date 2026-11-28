/**
 * SMART — vista previa de una revisión. Es la `preview_url` que devuelve el MCP:
 * `#/<env>/services/<slug>/guides/<guía>/revisions/<n>`.
 *
 * El HTML lo arma y sanea el hub, pero igual no se confía en él: va a un `iframe` con
 * `sandbox=""` (sin scripts, sin mismo origen, sin formularios) y `srcDoc`. Nunca se inserta
 * en el DOM de la app.
 */
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { Skeleton } from '@/components/common/Skeleton';
import { useHub } from '@/features/shell/HubContext';
import { GUIDE_NOT_FOUND, useGuideRevision } from '@/hooks/useGuide';
import { useMe } from '@/hooks/useMe';
import { formatDateTime } from '@/utils/format';
import { canDocument, revisionRole } from '@/utils/guides';
import { shortCommit } from '@/utils/docs';
import { GuideActionsBar } from './GuideActionsBar';
import { GuideStatusBadge, Pill } from './GuideStatusBadge';

interface GuidePreviewPageProps {
  slug: string;
  guideSlug: string;
  revision: number;
  onOpenGuide: () => void;
  onBackToList: () => void;
  onLabelResolved: (guideSlug: string, label: string) => void;
}

export function GuidePreviewPage(props: GuidePreviewPageProps): React.ReactElement {
  const { t } = useTranslation();
  const hub = useHub();
  const bundle = useGuideRevision(props.slug, props.guideSlug, props.revision);
  const me = useMe();
  const canWrite = me.data !== null && canDocument(me.data, props.slug);

  const { onLabelResolved, guideSlug } = props;
  const title = bundle.data?.guide.title;
  useEffect(() => {
    if (title) onLabelResolved(guideSlug, title);
  }, [title, guideSlug, onLabelResolved]);

  if (bundle.error) {
    const isMissingGuide = bundle.error.i18nKey === GUIDE_NOT_FOUND;
    // Una revisión que no existe es un 404 del hub; la guía sí existe y se puede abrir.
    const isMissingRevision = !isMissingGuide && bundle.error.status === 404;
    if (isMissingGuide || isMissingRevision) {
      return (
        <div style={{ padding: 'var(--cp-sp-5)' }}>
          <EmptyState
            icon="menu_book"
            title={t(isMissingGuide ? 'GUIDES.NOT_FOUND_TITLE' : 'GUIDES.REVISION_NOT_FOUND_TITLE')}
            body={
              isMissingGuide
                ? t('GUIDES.NOT_FOUND_BODY', { slug: props.guideSlug })
                : t('GUIDES.REVISION_NOT_FOUND_BODY', { number: props.revision })
            }
            action={
              <button
                type="button"
                className="cp-btn cp-btn--primary"
                onClick={isMissingGuide ? props.onBackToList : props.onOpenGuide}
              >
                {t(isMissingGuide ? 'GUIDES.BACK_TO_LIST' : 'GUIDES.BACK_TO_GUIDE')}
              </button>
            }
          />
        </div>
      );
    }
    return <ErrorState error={bundle.error} onRetry={bundle.reload} />;
  }

  if (!bundle.data) {
    return (
      <div style={{ padding: 'var(--cp-sp-5)', maxWidth: 1180 }} aria-busy="true">
        <Skeleton width={320} height={20} />
        <div style={{ marginTop: 'var(--cp-sp-4)' }}>
          <Skeleton height={420} />
        </div>
      </div>
    );
  }

  const { guide, revision } = bundle.data;
  const role = revisionRole(guide, revision.number);
  const hasIssues = revision.problems.length > 0 || revision.validation_errors.length > 0;

  return (
    <div style={{ flex: 1, padding: '20px var(--cp-sp-5) 32px', display: 'flex', flexDirection: 'column', gap: 'var(--cp-sp-4)' }}>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--cp-sp-3)', flexWrap: 'wrap' }}>
          <h1>{revision.title || guide.title}</h1>
          <Pill tone="muted" label={t('GUIDES.REVISION_NUMBER', { number: revision.number })} />
          {role ? (
            <Pill
              tone={role === 'published' ? 'ok' : 'info'}
              label={t(role === 'published' ? 'GUIDES.ROLE_PUBLISHED' : 'GUIDES.ROLE_DRAFT')}
            />
          ) : (
            <Pill tone="muted" label={t('GUIDES.ROLE_HISTORY')} />
          )}
          {guide.status === 'obsolete' ? <GuideStatusBadge status={guide.status} /> : null}
        </div>
        <div style={{ fontSize: 12, color: 'var(--cp-text-secondary)', marginTop: 4, display: 'flex', gap: 'var(--cp-sp-4)', flexWrap: 'wrap' }}>
          <span>{t(revision.origin === 'mcp' ? 'GUIDES.ORIGIN_MCP' : 'GUIDES.ORIGIN_WEB')}</span>
          <span>{revision.author || '—'}</span>
          <span>{formatDateTime(revision.created_at)}</span>
          {revision.template ? (
            <span className="cp-code">{`${revision.template.slug} v${revision.template.version}`}</span>
          ) : null}
          {revision.front_commit ? (
            <span className="cp-code">{t('GUIDES.FRONT_COMMIT', { commit: shortCommit(revision.front_commit) })}</span>
          ) : null}
          <span>{t('GUIDES.ASSETS_COUNT', { count: revision.assets.length })}</span>
          <button
            type="button"
            onClick={props.onOpenGuide}
            style={{ border: 0, background: 'transparent', color: 'var(--cp-primary-500)', fontWeight: 600, fontSize: 12, cursor: 'pointer', padding: 0 }}
          >
            {t('GUIDES.BACK_TO_GUIDE')}
          </button>
        </div>
      </div>

      <GuideActionsBar
        guide={guide}
        canWrite={canWrite}
        // El PDF es de la revisión publicada: bajarlo desde la vista previa de un borrador confunde.
        showPdf={role === 'published'}
        onChanged={bundle.reload}
        notify={hub.notify}
      />

      {hasIssues ? (
        <div className="cp-banner cp-banner--warning" style={{ display: 'block' }} role="status">
          <div style={{ fontWeight: 600, marginBottom: 4 }}>{t('GUIDES.ISSUES_TITLE')}</div>
          {revision.problems.length > 0 ? (
            <>
              <div style={{ marginBottom: 2 }}>{t('GUIDES.PROBLEMS_TITLE')}</div>
              <ul style={{ margin: '0 0 6px', paddingLeft: 18 }}>
                {revision.problems.map((problem, index) => (
                  <li key={`${index}-${problem}`}>{problem}</li>
                ))}
              </ul>
            </>
          ) : null}
          {revision.validation_errors.length > 0 ? (
            <>
              <div style={{ marginBottom: 2 }}>
                {t('GUIDES.VALIDATION_TITLE', { count: revision.validation_errors.length })}
              </div>
              <ul style={{ margin: 0, paddingLeft: 18 }}>
                {revision.validation_errors.map((error, index) => (
                  <li key={`${index}-${error.ruta}-${error.regla}`}>
                    <span className="cp-code">{error.ruta || '—'}</span>
                    {' · '}
                    {error.mensaje}
                    {error.regla ? (
                      <span style={{ color: 'var(--cp-text-secondary)' }}>{` (${error.regla})`}</span>
                    ) : null}
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </div>
      ) : null}

      <iframe
        title={t('GUIDES.PREVIEW_FRAME', { title: revision.title || guide.title })}
        sandbox=""
        srcDoc={revision.html}
        referrerPolicy="no-referrer"
        style={{
          flex: 1,
          width: '100%',
          minHeight: 560,
          height: 'calc(100vh - 220px)',
          border: '1px solid var(--cp-border)',
          borderRadius: 'var(--cp-r)',
          // El documento del hub se diseña para papel y PDF: siempre sobre blanco, también en modo oscuro.
          background: '#fff',
        }}
      />
    </div>
  );
}
