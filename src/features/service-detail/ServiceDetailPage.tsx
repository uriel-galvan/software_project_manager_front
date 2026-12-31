/** SMART — ficha de servicio: cinco pestañas (Resumen, Endpoints, Dependencias, Arquitectura, Documentación). */
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchService, fetchServiceEndpoints } from '@/api/registry.api';
import { ErrorState } from '@/components/common/ErrorState';
import { TableSkeleton } from '@/components/common/Skeleton';
import { DiagnosticsPanel } from '@/features/diagnostics/DiagnosticsPanel';
import { FrontCallsTab } from '@/features/front-calls/FrontCallsTab';
import { FrontConsumersPanel } from '@/features/front-calls/FrontConsumersPanel';
import { HealthBanner } from '@/features/health/HealthBanner';
import { useHealthCopy } from '@/features/health/useHealthCopy';
import { ServiceAdminTab } from '@/features/service-admin/ServiceAdminTab';
import { useAsync } from '@/hooks/useAsync';
import { useRouteQuery } from '@/hooks/useRouteQuery';
import { exactNumber } from '@/utils/format';
import { neighboursOf } from '@/utils/graph';
import { canCreateService, canDocumentService, canManageService } from '@/utils/permissions';
import { endpointStats } from './endpointStats';
import { ServiceArchitectureTab } from './ServiceArchitectureTab';
import { ServiceDependencies } from './ServiceDependencies';
import { ServiceCoverageTab } from './ServiceCoverageTab';
import { ServiceDocsTab } from './ServiceDocsTab';
import { ServiceEndpointsTab } from './ServiceEndpointsTab';
import { ServiceHeader } from './ServiceHeader';
import { ServiceOverview } from './ServiceOverview';
import { resolveServiceTab, serviceTabSearch, type ServiceTab } from './serviceTabs';
import type { EndpointSummary, ServiceDetail } from '@/types/api';
import { useEnvironment, useHubView, useMe, useOpenHealthPanel, useReload, useServiceName, useSetWindowDays, useWindowDays } from '@/stores/hubSelectors';

interface ServiceDetailPageProps {
  slug: string;
  /** Ruta `/services/{slug}/guides`, anterior al rediseño: abre Documentación › Guías. */
  showGuides: boolean;
  /** Cambia de pestaña: la ruta de la ficha con esa búsqueda. */
  onNavigate: (search: string | undefined) => void;
  onOpenEndpoint: (slug: string, endpointId: number) => void;
  onOpenService: (slug: string) => void;
  /** Modelo de datos del servicio (vista «Datos» de Arquitectura). */
  onOpenData: (slug: string) => void;
  /** Cobertura de documentación del servicio, en Documentar. */
  onOpenCoverage: () => void;
}

interface ServiceBundle {
  service: ServiceDetail;
  endpoints: EndpointSummary[];
}

export function ServiceDetailPage(props: ServiceDetailPageProps): React.ReactElement {
  const { t } = useTranslation();
  const hubEnvironment = useEnvironment();
  const me = useMe();
  const openHealthPanel = useOpenHealthPanel();
  const reload = useReload();
  const setWindowDays = useSetWindowDays();
  const hubWindowDays = useWindowDays();
  const { graph: hubGraph, healthOf } = useHubView();
  const copy = useHealthCopy();
  const serviceName = useServiceName();
  const [query] = useRouteQuery();
  const canManage = canManageService(me, props.slug);
  const includeRetired = query.get('retired') === '1';

  const bundle = useAsync<ServiceBundle>(
    async (signal) => {
      const [service, endpoints] = await Promise.all([
        fetchService(props.slug, signal),
        fetchServiceEndpoints(props.slug, hubEnvironment, includeRetired, signal),
      ]);
      return { service, endpoints };
    },
    [props.slug, hubEnvironment, includeRetired],
  );

  const endpoints = bundle.data?.endpoints;
  const stats = useMemo(() => endpointStats(endpoints ?? []), [endpoints]);
  const neighbours = useMemo(() => neighboursOf(hubGraph, props.slug), [hubGraph, props.slug]);
  const health = healthOf(props.slug);

  if (bundle.error) return <ErrorState error={bundle.error} onRetry={bundle.reload} />;
  if (!bundle.data) {
    return (
      <div className="svc-body">
        <div className="cp-card">
          <TableSkeleton columns="1fr 1fr 1fr" rows={6} />
        </div>
      </div>
    );
  }

  const { service } = bundle.data;
  const displayName = service.reg_name || service.reg_slug;
  const state = resolveServiceTab({
    tab: query.get('tab'), section: query.get('section'), showGuides: props.showGuides,
    isFrontend: service.is_frontend, canManage,
  });
  const goTab = (tab: ServiceTab, section?: string, extra?: string): void => {
    const base = serviceTabSearch(tab, service.is_frontend, section);
    props.onNavigate([base, extra].filter(Boolean).join('&') || undefined);
  };
  const onOpenEndpoint = (id: number): void => props.onOpenEndpoint(props.slug, id);

  return (
    <div className="svc-page">
      <ServiceHeader
        service={service}
        health={health}
        endpointCount={bundle.data.endpoints.length}
        activeTab={state.tab}
        canManage={canManage}
        onTabChange={(tab) => goTab(tab)}
        onOpenHealth={() => openHealthPanel(props.slug)}
      />

      {health.status === 'ok' || service.is_frontend ? null : (
        <div className="svc-banner">
          <HealthBanner
            status={health.status}
            title={copy.warningTitle(health, displayName)}
            detail={warningDetail()}
            actionLabel={t('HEALTH.WARN_ACTION', { slug: props.slug })}
            onAction={() => openHealthPanel(props.slug)}
          />
        </div>
      )}

      {state.tab === 'summary' ? (
        <ServiceOverview
          service={service}
          environment={hubEnvironment}
          endpointCount={bundle.data.endpoints.length}
          undocumentedCount={stats.undocumentedCount}
          methodCounts={stats.methodCounts}
          consumerCount={neighbours.incoming.length}
          dependencyCount={neighbours.outgoing.length}
          canManage={canManage}
          onOpenTab={(tab) => goTab(tab)}
          onShowUndocumented={() => goTab('endpoints', undefined, 'undocumented=1')}
          onOpenCoverage={() => goTab('coverage')}
          onReviewNotes={() => goTab('docs', 'notes')}
          onOpenService={props.onOpenService}
          onServiceChanged={bundle.reload}
        />
      ) : state.tab === 'endpoints' ? (
        <ServiceEndpointsTab
          endpoints={bundle.data.endpoints}
          isLoading={bundle.isLoading}
          environment={hubEnvironment}
          windowDays={hubWindowDays}
          onOpenEndpoint={onOpenEndpoint}
        />
      ) : state.tab === 'calls' ? (
        <FrontCallsTab slug={props.slug} onOpenEndpoint={props.onOpenEndpoint} onOpenService={props.onOpenService} />
      ) : state.tab === 'dependencies' ? (
        <>
          <ServiceDependencies
            slug={props.slug}
            name={displayName}
            incoming={neighbours.incoming}
            outgoing={neighbours.outgoing}
            windowDays={hubWindowDays}
            onChangeWindow={setWindowDays}
            serviceName={serviceName}
            environment={hubEnvironment}
            onOpenService={props.onOpenService}
            onOpenEndpoint={props.onOpenEndpoint}
          />
          {service.is_frontend ? null : (
            <div className="svc-body">
              <DiagnosticsPanel slug={props.slug} onOpenEndpoint={props.onOpenEndpoint} onOpenService={props.onOpenService} />
              <FrontConsumersPanel slug={props.slug} onOpenEndpoint={props.onOpenEndpoint} onOpenService={props.onOpenService} />
            </div>
          )}
        </>
      ) : state.tab === 'architecture' ? (
        <ServiceArchitectureTab slug={props.slug} onOpenData={() => props.onOpenData(props.slug)} />
      ) : state.tab === 'coverage' ? (
        <ServiceCoverageTab
          slug={props.slug}
          environment={hubEnvironment}
          onOpenEndpoint={onOpenEndpoint}
          onOpenDocumentar={canDocumentService(me, props.slug) ? props.onOpenCoverage : undefined}
        />
      ) : state.tab === 'docs' ? (
        <ServiceDocsTab
          slug={props.slug}
          env={hubEnvironment}
          system={service.system}
          section={state.section}
          onChangeSection={(section) => goTab('docs', section)}
        />
      ) : (
        <ServiceAdminTab
          service={service}
          onOpenService={props.onOpenService}
          canEditRepository={canCreateService(me)}
          onServiceChanged={() => {
            bundle.reload();
            // El catálogo compartido también muestra nombre y equipo.
            reload();
          }}
        />
      )}
    </div>
  );

  function warningDetail(): string {
    if (health.status === 'no_data') return t('SERVICE.WARN_NO_DATA', { env: hubEnvironment });
    if (health.status === 'no_reporting') {
      return t('SERVICE.WARN_NO_REPORTING', { name: displayName, last: copy.relative(health.raw?.last_batch_at) });
    }
    if ((health.raw?.dropped_24h ?? 0) > 0) return t('SERVICE.WARN_DROPPED', { dropped: exactNumber(health.raw?.dropped_24h ?? 0) });
    return t('SERVICE.WARN_SAMPLING', { rate: copy.samplePercent(health.raw), env: hubEnvironment });
  }
}
