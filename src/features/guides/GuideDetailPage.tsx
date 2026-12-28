/** SMART — una guía: se abre para leerla; quien puede documentar el servicio pasa a trabajarla con `?mode=edit`. */
import { ErrorState } from '@/components/common/ErrorState';
import { TableSkeleton } from '@/components/common/Skeleton';
import { useHub } from '@/features/shell/HubContext';
import { useAsync } from '@/hooks/useAsync';
import { useRouteQuery } from '@/hooks/useRouteQuery';
import { canDocumentService } from '@/utils/permissions';
import type { Environment } from '@/types/api';
import { readGuide } from './guideReading';
import { GuideReadingView } from './GuideReadingView';
import { GuideWorkMode } from './GuideWorkMode';

interface GuideDetailPageProps {
  service: string;
  slug: string;
  env: Environment;
}

export function GuideDetailPage({ service, slug, env }: GuideDetailPageProps): React.ReactElement {
  const hub = useHub();
  const [query] = useRouteQuery();
  const request = useAsync((signal) => readGuide(service, slug, signal), [service, slug]);
  if (request.error) return <ErrorState error={request.error} onRetry={request.reload} />;
  if (!request.data) return <TableSkeleton rows={4} columns="1fr 1fr" />;

  const canEdit = canDocumentService(hub.me, service);
  // El permiso solo decide qué se ofrece; cada acción de la guía la sigue autorizando el hub.
  if (canEdit && query.get('mode') === 'edit') {
    return <GuideWorkMode guide={request.data} env={env} isLoading={request.isLoading} onReload={request.reload} />;
  }
  return <GuideReadingView guide={request.data} env={env} canEdit={canEdit} />;
}
