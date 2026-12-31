/** SMART — Inicio: buscar, elegir por dónde empezar, ver los servicios de un vistazo y, para HUB.ADMIN, lo que requiere atención. */
import { useTranslation } from 'react-i18next';
import { ErrorState } from '@/components/common/ErrorState';
import type { Route } from '@/types/ui';
import { attentionItems, type AttentionItem } from '@/utils/attention';
import { HomeAttention } from './HomeAttention';
import { HomeSearch } from './HomeSearch';
import { HomeServices } from './HomeServices';
import { HomeStart } from './HomeStart';
import { useEnvironment, useHubError, useHubLoading, useHubView, useOpenHealthPanel, useReload, useServices } from '@/stores/hubSelectors';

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
  const environment = useEnvironment();
  const hubError = useHubError();
  const hubIsLoading = useHubLoading();
  const openHealthPanel = useOpenHealthPanel();
  const reload = useReload();
  const services = useServices();
  const { rows: hubRows, unresolved } = useHubView();
  const env = environment;
  if (hubError) return <ErrorState error={hubError} onRetry={reload} />;

  const openService = (slug: string, search?: string): void => navigate({ screen: 'service', env, slug, search });
  const endpointTotal = hubRows.reduce((sum, row) => sum + row.endpointCount, 0);
  // Los más usados primero: es el mismo orden por defecto del catálogo.
  const glance = [...hubRows].sort((a, b) => b.consumerCount - a.consumerCount || a.name.localeCompare(b.name)).slice(0, GLANCE_ROWS);
  const items = attentionItems(hubRows, unresolved?.hosts ?? [], services);

  const act = (item: AttentionItem): void => {
    if (item.kind === 'noReporting' && item.slugs[0]) openHealthPanel(item.slugs[0]);
    else if (item.kind === 'noTeam' && item.slugs[0]) openService(item.slugs[0], 'tab=admin');
    else navigate({ screen: 'registry', env });
  };

  return (
    <section className="hub-page hub-home" aria-label={t('UX.HOME')}>
      <HomeSearch endpointTotal={endpointTotal} onOpenService={(slug) => openService(slug)} onOpenEndpoint={onOpenEndpoint} onOpenGuide={onOpenGuide} />
      <HomeStart env={env} serviceCount={hubRows.length} canDocument={canDocument} />
      <div className={isAdmin ? 'hub-home-columns' : undefined}>
        <HomeServices env={env} rows={glance} isLoading={hubIsLoading} onOpenHealth={openHealthPanel} />
        {isAdmin ? <HomeAttention items={items} env={env} onAct={act} /> : null}
      </div>
    </section>
  );
}
