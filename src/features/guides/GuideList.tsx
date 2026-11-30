import { useTranslation } from 'react-i18next';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { TableSkeleton } from '@/components/common/Skeleton';
import type { AsyncState } from '@/hooks/useAsync';
import type { Environment } from '@/types/api';
import type { GuideSearchHit, GuideSummary } from '@/types/guides';
import { guideHref } from './guideReading';
import { GuideRevisionsSummary, GuideStatus } from './GuideStatus';

interface GuideListProps {
  request: AsyncState<readonly (GuideSummary | GuideSearchHit)[]>;
  env: Environment;
  emptyTitle: string;
  serviceName?: (slug: string) => string;
}

export function GuideList({ request, env, emptyTitle, serviceName }: GuideListProps): React.ReactElement {
  const { t } = useTranslation();
  return (
    <div className="cp-card guide-list" aria-busy={request.isLoading}>
      {request.isLoading ? <TableSkeleton columns="1fr 1fr" rows={4} /> : request.error ? (
        <ErrorState error={request.error} onRetry={request.reload} />
      ) : request.data?.length ? (
        <ul className="guide-list-items">
          {request.data.map((guide) => (
            <li key={guide.id} className="guide-list-item">
              <div className="guide-list-heading">
                <a className="guide-link" href={guideHref(env, guide.service, guide.slug)}>
                  {guide.title || guide.slug}
                </a>
                <GuideStatus guide={guide} />
              </div>
              {serviceName ? <p className="guide-muted">{serviceName(guide.service)}</p> : null}
              <GuideRevisionsSummary guide={guide} />
              {'channels' in guide && guide.channels.length ? (
                <p className="guide-muted">{t('GUIDES.CHANNELS', {
                  names: guide.channels.map((channel) => t(`GUIDES.CHANNEL.${channel}`, {
                    defaultValue: channel,
                  })).join(', '),
                })}</p>
              ) : null}
            </li>
          ))}
        </ul>
      ) : <EmptyState icon="menu_book" title={emptyTitle} />}
    </div>
  );
}
