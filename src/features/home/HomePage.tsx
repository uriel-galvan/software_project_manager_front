/** SMART — Inicio: buscar, elegir por dónde empezar, ver los servicios de un vistazo y, para HUB.ADMIN, lo que requiere atención. */
import { useTranslation } from 'react-i18next';
import { ErrorState } from '@/components/common/ErrorState';
import { useHub } from '@/features/shell/HubContext';
import type { Route } from '@/types/ui';
import { attentionItems, type AttentionItem } from '@/utils/attention';
import { HomeAttention } from './HomeAttention';
import { HomeSearch } from './HomeSearch';
import { HomeServices } from './HomeServices';
import { HomeStart } from './HomeStart';

const GLANCE_ROWS = 5;

interface HomePageProps {
  canDocument: boolean;
  isAdmin: boolean;
  navigate: (route: Route) => void;
  onOpenEndpoint: (slug: string, endpointId: number) => void;
  onOpenGuide: (slug: string, guideSlug: string) => void;
}

export function HomePage({ canDocument, isAdmin, navigate, onOpenEndpoint, onOpenGuide }: HomePageProps): React.ReactElement {
  const { t } = useTranslation();
  const hub = useHub();
  const env = hub.environment;
  if (hub.error) return <ErrorState error={hub.error} onRetry={hub.reload} />;

  const openService = (slug: string, search?: string): void => navigate({ screen: 'service', env, slug, search });
  const endpointTotal = hub.rows.reduce((sum, row) => sum + row.endpointCount, 0);
  // Los más usados primero: es el mismo orden por defecto del catálogo.
  const glance = [...hub.rows].sort((a, b) => b.consumerCount - a.consumerCount || a.name.localeCompare(b.name)).slice(0, GLANCE_ROWS);
  const items = attentionItems(hub.rows, hub.unresolved?.hosts ?? [], hub.services);

  const act = (item: AttentionItem): void => {
    if (item.kind === 'noReporting' && item.slugs[0]) hub.openHealthPanel(item.slugs[0]);
    else if (item.kind === 'noTeam' && item.slugs[0]) openService(item.slugs[0], 'tab=admin');
    else navigate({ screen: 'services', env });
  };

  return (
    <section className="hub-page hub-home" aria-label={t('UX.HOME')}>
      <HomeSearch endpointTotal={endpointTotal} onOpenService={(slug) => openService(slug)} onOpenEndpoint={onOpenEndpoint} onOpenGuide={onOpenGuide} />
      <HomeStart env={env} serviceCount={hub.rows.length} canDocument={canDocument} />
      <div className={isAdmin ? 'hub-home-columns' : undefined}>
        <HomeServices env={env} rows={glance} isLoading={hub.isLoading} onOpenHealth={hub.openHealthPanel} />
        {isAdmin ? <HomeAttention items={items} env={env} onAct={act} /> : null}
      </div>
    </section>
  );
}
