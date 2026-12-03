import { useTranslation } from 'react-i18next';
import { ErrorState } from '@/components/common/ErrorState';
import { TableSkeleton } from '@/components/common/Skeleton';
import { useAsync } from '@/hooks/useAsync';
import type { RevisionDetail } from '@/types/guides';
import { readRevision } from './guideReading';
import './guides.css';

interface GuideRevisionPageProps {
  service: string;
  slug: string;
  number: number;
}

export function GuideRevisionPage({ service, slug, number }: GuideRevisionPageProps): React.ReactElement {
  const { t } = useTranslation();
  const request = useAsync((signal) => readRevision(service, slug, number, signal), [service, slug, number]);
  const title = request.data?.title || slug;
  const label = t('GUIDES.PREVIEW_TITLE', { title, number });
  return (
    <section className="guide-page">
      <header className="guide-list-heading">
        <h1>{label}</h1>
        <button className="cp-btn cp-btn--ghost" type="button" disabled={request.isLoading}
          onClick={request.reload}>
          {t('GUIDES.RELOAD_PREVIEW')}
        </button>
      </header>
      {request.error ? (
        <ErrorState error={request.error} onRetry={request.reload} />
      ) : request.isLoading || !request.data ? (
        <TableSkeleton columns="1fr" rows={5} />
      ) : (
        <>
          <RevisionIssues revision={request.data} />
          <iframe className="guide-preview" sandbox="" referrerPolicy="no-referrer"
            srcDoc={request.data.html} title={label} />
        </>
      )}
    </section>
  );
}

function RevisionIssues({ revision }: { revision: RevisionDetail }): React.ReactElement | null {
  const { t } = useTranslation();
  if (!revision.validation_errors.length && !revision.problems.length) return null;
  return (
    <section className="cp-card guide-panel guide-issues">
      {revision.validation_errors.length ? (
        <>
          <h2>{t('GUIDES.SAVED_VALIDATION_ERRORS')}</h2>
          <ul>{revision.validation_errors.map((issue, index) => (
            <li key={index}><code>{issue.ruta}</code>{' '}{issue.mensaje}</li>
          ))}</ul>
        </>
      ) : null}
      {revision.problems.length ? (
        <>
          <h2>{t('GUIDES.PREVIEW_PROBLEMS')}</h2>
          <ul>{revision.problems.map((problem, index) => <li key={index}>{problem}</li>)}</ul>
        </>
      ) : null}
    </section>
  );
}
