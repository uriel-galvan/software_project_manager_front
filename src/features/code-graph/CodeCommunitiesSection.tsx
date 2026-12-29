/**
 * SMART — vista «Grupos» de la pestaña «Código»: pide al hub los grupos de módulos muy unidos (fase D, Louvain
 * determinista sin IA) y los pasa a la lista. Es una sugerencia: el sentido de negocio lo decide una persona.
 */
import { useTranslation } from 'react-i18next';
import { fetchCodeCommunities } from '@/api/codegraph.api';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { TableSkeleton } from '@/components/common/Skeleton';
import { useAsync } from '@/hooks/useAsync';
import type { CodeGraphLevel } from '@/types/codegraph';
import { CommunityBetweenList } from './CommunityBetweenList';
import { CommunityGroups } from './CommunityGroups';

interface CodeCommunitiesSectionProps {
  slug: string;
  level: CodeGraphLevel;
  selected: string | null;
  onSelectUnit: (unit: string) => void;
}

export function CodeCommunitiesSection({
  slug, level, selected, onSelectUnit,
}: CodeCommunitiesSectionProps): React.ReactElement {
  const { t } = useTranslation();
  const communities = useAsync((signal) => fetchCodeCommunities(slug, level, signal), [slug, level]);
  const data = communities.data;

  if (communities.error) {
    return <section className="cp-card cg-panel"><ErrorState error={communities.error} onRetry={communities.reload} /></section>;
  }
  if (!data) {
    return (
      <section className="cp-card cg-panel" role="status" aria-label={t('CODEGRAPH.GROUPS.LOADING')}>
        <TableSkeleton columns="1fr 3fr" rows={6} />
      </section>
    );
  }
  if (!data.isAvailable || data.groups.length === 0) {
    return (
      <section className="cp-card cg-panel">
        <EmptyState icon="hub" title={t('CODEGRAPH.GROUPS.EMPTY_TITLE')} body={t('CODEGRAPH.GROUPS.EMPTY_BODY')} compact />
      </section>
    );
  }
  return (
    <>
      <CommunityGroups communities={data} selected={selected} onSelectUnit={onSelectUnit} />
      <CommunityBetweenList between={data.between} omitted={data.betweenOmitted} onSelectUnit={onSelectUnit} />
    </>
  );
}
