/** SMART — arma la pantalla: miga de pan, ruta activa, panel de salud y paleta. */
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AppNavigation } from '@/components/layout/AppNavigation';
import { Modal } from '@/components/common/Modal';
import { Breadcrumbs, type Crumb } from '@/components/layout/Breadcrumbs';
import { TableSkeleton } from '@/components/common/Skeleton';
import { AccessPage } from '@/features/access/AccessPage';
import { DataModelPage } from '@/features/data-model/DataModelPage';
import { DataModulePage } from '@/features/data-model/DataModulePage';
import { PendingAccessPage } from '@/features/access/PendingAccessPage';
import { usePendingPeople } from '@/features/access/usePendingPeople';
import { HelpPage } from '@/features/help/HelpPage';
import { RegistryPage } from '@/features/registry/RegistryPage';
import { useLogout } from '@/features/access/useLogout';
import { DocsPage } from '@/features/docs/DocsPage';
import { EndpointDetailPage } from '@/features/endpoint-detail/EndpointDetailPage';
import { GuideDetailPage } from '@/features/guides/GuideDetailPage';
import { GuideRevisionPage } from '@/features/guides/GuideRevisionPage';
import { GlobalGuidesPage } from '@/features/guides/GlobalGuidesPage';
import { HealthPanel } from '@/features/health/HealthPanel';
import { HomePage } from '@/features/home/HomePage';
import { NoteDetailPage } from '@/features/notes/NoteDetailPage';
import { NotesListPage } from '@/features/notes/NotesListPage';
import { SearchPalette } from '@/features/search/SearchPalette';
import { ServiceDetailPage } from '@/features/service-detail/ServiceDetailPage';
import { ServicesPage } from '@/features/services/ServicesPage';
import { StatesPage } from '@/features/system/StatesPage';
import { SystemPage } from '@/features/system/SystemPage';
import { GlobalTemplatesPage } from '@/features/templates/GlobalTemplatesPage';
import { notesListRoute } from '@/hooks/useHashRoute';
import { isAwaitingAccess } from '@/utils/access';
import { dataRoute, viewOf } from '@/utils/datamodel';
import { accessIsMcp, canSeeDocumentar } from '@/utils/navigation';
import { canCreateService, isHubAdmin } from '@/utils/permissions';
import { EnvironmentEmpty } from './EnvironmentEmpty';
import { useHub, useServiceName } from './HubContext';
import type { EndpointSection, Route, ThemeMode } from '@/types/ui';

const TemplatePage = lazy(() => import('@/features/templates/TemplatePage'));

interface HubShellProps {
  route: Route;
  isMenuOpen: boolean;
  onCloseMenu: () => void;
  theme: ThemeMode;
  healthFor: string | null;
  isSearchOpen: boolean;
  onCloseHealth: () => void;
  onCloseSearch: () => void;
  navigate: (route: Route) => void;
}

export function HubShell(props: HubShellProps): React.ReactElement {
  const { t } = useTranslation();
  const hub = useHub();
  const serviceName = useServiceName();
  const logout = useLogout(hub.notify);
  const [endpointLabel, setEndpointLabel] = useState<string>('');

  const env = props.route.env;
  const pendingPeople = usePendingPeople(isHubAdmin(hub.me));
  const go = (partial: Partial<Route>): void =>
    props.navigate({ env, screen: 'services', ...partial });

  const openService = (slug: string): void => go({ screen: 'service', slug });
  const openEndpoint = (slug: string, endpointId: number, section?: EndpointSection): void =>
    go({ screen: 'endpoint', slug, endpointId, search: section === 'contract' ? 'tab=contract' : undefined });
  const openDeps = (slug: string, endpointId: number): void =>
    go({ screen: 'endpointDeps', slug, endpointId });
  const openGuide = (slug: string, guideSlug: string): void =>
    go({ screen: 'guide', slug, guideSlug });

  const crumbs = buildCrumbs();
  const mainRef = useRef<HTMLElement>(null);
  const locationKey = `${props.route.screen}/${props.route.slug}/${props.route.endpointId}/${props.route.guideSlug}/${props.route.revision}/${props.route.moduleKey}`;
  const previousLocation = useRef(locationKey);
  useEffect(() => {
    if (previousLocation.current !== locationKey) mainRef.current?.focus();
    previousLocation.current = locationKey;
  }, [locationKey]);

  const healthService = props.healthFor
    ? hub.services.find((service) => service.reg_slug === props.healthFor)
    : undefined;

  return (
    <>
      <div className="hub-workspace">
        <aside className="hub-sidebar"><AppNavigation route={props.route} isAdmin={isHubAdmin(hub.me)} canDocument={canSeeDocumentar(hub.me)} pendingPeople={pendingPeople} /></aside>
        <div className="hub-content theme-light">
          <Breadcrumbs crumbs={crumbs} />
          <main ref={mainRef} id="hub-main" tabIndex={-1}>{renderScreen()}</main>
        </div>
      </div>
      {props.isMenuOpen ? <Modal size="sm" ariaLabel={t('UX.MENU')} header={<strong>{t('COMMON.APP_NAME')}</strong>} onClose={props.onCloseMenu}>
        <AppNavigation route={props.route} onNavigate={props.onCloseMenu} isAdmin={isHubAdmin(hub.me)} canDocument={canSeeDocumentar(hub.me)} pendingPeople={pendingPeople} />
      </Modal> : null}

      {props.healthFor ? (
        <HealthPanel
          slug={props.healthFor}
          name={healthService?.reg_name || props.healthFor}
          team={healthService?.reg_owner_team ?? ''}
          view={hub.healthOf(props.healthFor)}
          onClose={props.onCloseHealth}
          onGoToService={() => {
            const slug = props.healthFor;
            props.onCloseHealth();
            if (slug) openService(slug);
          }}
        />
      ) : null}

      {props.isSearchOpen ? (
        <SearchPalette
          key={`search-${env}`}
          environment={env}
          onClose={props.onCloseSearch}
          onOpenService={(slug) => {
            props.onCloseSearch();
            openService(slug);
          }}
          onOpenEndpoint={(slug, endpointId) => {
            props.onCloseSearch();
            openEndpoint(slug, endpointId);
          }}
          onOpenGuide={(slug, guideSlug) => {
            props.onCloseSearch();
            openGuide(slug, guideSlug);
          }}
        />
      ) : null}
    </>
  );

  function renderScreen(): React.ReactElement {
    // Entró con Keycloak pero el administrador aún no le da acceso (o se lo quitó): nada más tiene sentido.
    if (hub.me && isAwaitingAccess(hub.me)) return <PendingAccessPage me={hub.me} onLogout={logout} />;
    if (props.route.screen === 'access') return isHubAdmin(hub.me) ? <AccessPage /> : <DocsPage />;
    if (props.route.screen === 'home') return <HomePage canDocument={canSeeDocumentar(hub.me)} isAdmin={isHubAdmin(hub.me)} navigate={props.navigate} onOpenEndpoint={openEndpoint} onOpenGuide={openGuide} />;
    if (props.route.screen === 'technical') return <NotesListPage key={`notes-${env}`} env={env} />;
    if (props.route.screen === 'globalTemplates') return <GlobalTemplatesPage env={env} navigate={props.navigate} />;
    if (props.route.screen === 'registry') return isHubAdmin(hub.me) ? <RegistryPage onOpenService={openService} /> : <DocsPage />;
    if (props.route.screen === 'help') return <HelpPage />;
    if (props.route.screen === 'states') return <StatesPage />;
    if (props.route.screen === 'system') return <SystemPage theme={props.theme} />;
    // Cargar documentación sirve justo cuando el entorno está vacío: es cómo se llena.
    if (props.route.screen === 'docs') return <DocsPage />;
    if (props.route.screen === 'globalGuides') return <GlobalGuidesPage key={`global-guides-${env}`} env={env} />;
    if (props.route.screen === 'note' && props.route.noteSlug) {
      return <NoteDetailPage key={props.route.noteSlug} env={env} noteSlug={props.route.noteSlug} />;
    }

    // Solo en el catálogo: la ficha de un servicio recién creado (sin manifest
    // todavía) tiene que poder abrirse para emitirle su token.
    if (hub.isEnvironmentEmpty && props.route.screen === 'services') {
      return (
        <EnvironmentEmpty
          environment={env}
          canCreate={canCreateService(hub.me)}
          registered={hub.services.map((service) => service.reg_slug)}
          onBackToProd={() => props.navigate({ ...props.route, env: 'prod' })}
          onOpenService={openService}
          onServiceCreated={(slug) => {
            hub.reload();
            openService(slug);
          }}
        />
      );
    }

    const { screen, slug, guideSlug, revision, templateScope, templateSlug, templateVersion } = props.route;
    if (slug && (screen === 'templates' || screen === 'template')) {
      return (
        <Suspense fallback={<TableSkeleton rows={4} columns="1fr 1fr" />}>
          <TemplatePage key={`${slug}/${templateScope}/${templateSlug}/${templateVersion}`}
            service={slug} env={env}
            template={templateScope && templateSlug
              ? { scope: templateScope, slug: templateSlug, version: templateVersion } : undefined}
            onOpenTemplate={(template) => go({ screen: 'template', slug,
              templateScope: template.scope, templateSlug: template.slug, templateVersion: template.version })} />
        </Suspense>
      );
    }
    if (slug && (screen === 'data' || screen === 'dataModule')) {
      const openModule = (moduleKey: string): void => go(dataRoute(env, slug, moduleKey));
      const openCode = (): void => go({ screen: 'service', slug, search: 'tab=architecture' });
      return screen === 'dataModule' && props.route.moduleKey ? (
        <DataModulePage key={`${slug}/${props.route.moduleKey}/${env}`} slug={slug} moduleKey={props.route.moduleKey}
          environment={env} theme={props.theme} onOpenModule={openModule} onOpenCode={openCode} />
      ) : (
        <DataModelPage key={`${slug}/${viewOf(props.route.search)}/${env}`} slug={slug} environment={env}
          view={viewOf(props.route.search)} theme={props.theme} onOpenModule={openModule} onOpenCode={openCode}
          onChangeView={(view) => go(dataRoute(env, slug, undefined, view))} />
      );
    }
    if (slug && guideSlug && screen === 'guideRevision' && revision !== undefined) {
      return <GuideRevisionPage key={`${slug}/${guideSlug}/${revision}`}
        service={slug} slug={guideSlug} number={revision} />;
    }
    if (slug && guideSlug && screen === 'guide') {
      return <GuideDetailPage key={`${slug}/${guideSlug}`} service={slug} slug={guideSlug} env={env} />;
    }
    if (slug && (screen === 'service' || screen === 'guides')) {
      return (
        <ServiceDetailPage
          key={slug}
          slug={slug}
          showGuides={screen === 'guides'}
          onNavigate={(search) => go({ screen: 'service', slug, search })}
          onOpenEndpoint={openEndpoint}
          onOpenService={openService}
          onOpenData={(target) => go(dataRoute(env, target))}
          onOpenCoverage={() => go({ screen: 'docs', search: 'tab=coverage' })}
        />
      );
    }

    if (
      (props.route.screen === 'endpoint' || props.route.screen === 'endpointDeps') &&
      props.route.endpointId
    ) {
      return (
        <EndpointDetailPage
          key={props.route.endpointId}
          endpointId={props.route.endpointId}
          isDepsScreen={props.route.screen === 'endpointDeps'}
          onLabelResolved={setEndpointLabel}
          onCopied={(messageKey) => hub.notify(t(messageKey), 'success')}
          onOpenService={openService}
          onOpenEndpoint={openEndpoint}
          onOpenDepsScreen={openDeps}
        />
      );
    }

    return <ServicesPage onOpenService={openService} />;
  }

  function buildCrumbs(): Crumb[] {
    if (props.route.screen === 'home') return [{ label: t('UX.HOME') }];
    if (props.route.screen === 'technical') return [{ label: t('UX.TECHNICAL_NOTES') }];
    if (props.route.screen === 'globalTemplates') return [{ label: t('UX.MANUALS'), onClick: () => go({ screen: 'globalGuides' }) }, { label: t('UX.TEMPLATES') }];
    if (props.route.screen === 'help') return [{ label: t('UX.HELP') }];
    if (props.route.screen === 'states') return [{ label: t('UX.HELP'), onClick: () => go({ screen: 'help' }) }, { label: t('NAV.STATES') }];
    if (props.route.screen === 'system') return [{ label: t('UX.HELP'), onClick: () => go({ screen: 'help' }) }, { label: t('NAV.SYSTEM') }];
    if (props.route.screen === 'registry') return [{ label: t('UX.ADMINISTRATION') }, { label: t('UX.REGISTRY') }];
    if (props.route.screen === 'docs') return [{ label: t('UX.MANAGEMENT') }];
    if (props.route.screen === 'access') return [{ label: t('UX.ADMINISTRATION') }, { label: t(accessIsMcp(props.route) ? 'UX.CONNECTIONS' : 'NAV.ACCESS') }];
    if (props.route.screen === 'globalGuides') return [{ label: t('UX.MANUALS') }];
    if (props.route.screen === 'note') {
      // Una nota abierta desde la ficha de un servicio vuelve a esa ficha, no a la lista global.
      const fromService = new URLSearchParams(props.route.search).get('from');
      if (fromService) {
        return [
          { label: t('UX.EXPLORE') },
          { label: t('NAV.SERVICES'), onClick: () => go({ screen: 'services' }) },
          { label: serviceName(fromService), onClick: () => openService(fromService) },
          { label: t('UX.TECHNICAL_NOTES'), onClick: () => go({ screen: 'service', slug: fromService, search: 'tab=docs&section=notes' }) },
          { label: props.route.noteSlug ?? '', isCode: true },
        ];
      }
      return [
        { label: t('UX.TECHNICAL_NOTES'), onClick: () => go(notesListRoute(env)) },
        { label: props.route.noteSlug ?? '', isCode: true },
      ];
    }

    if ((props.route.screen === 'guide' || props.route.screen === 'guideRevision') && props.route.slug && props.route.guideSlug) {
      // Una guía se lee desde Manuales y Guías, no desde la ficha del servicio.
      const { slug: guideService, guideSlug: guideName } = props.route;
      const crumbs: Crumb[] = [
        { label: t('UX.MANUALS'), onClick: () => go({ screen: 'globalGuides' }) },
        { label: serviceName(guideService), onClick: () => go({ screen: 'guides', slug: guideService }) },
        { label: guideName, onClick: () => go({ screen: 'guide', slug: guideService, guideSlug: guideName }) },
      ];
      if (props.route.screen === 'guideRevision') crumbs.push({ label: t('GUIDES.REVISION', { number: props.route.revision }) });
      return crumbs;
    }

    const list: Crumb[] = [
      { label: t('UX.EXPLORE') },
      { label: t('NAV.SERVICES'), onClick: () => go({ screen: 'services' }) },
    ];
    if (!props.route.slug) return list;

    const slug = props.route.slug;
    list.push({ label: serviceName(slug), onClick: () => openService(slug) });

    const { screen, guideSlug, revision, templateScope, templateSlug, templateVersion } = props.route;
    if (screen === 'guides' || screen === 'guide' || screen === 'guideRevision') {
      list.push({ label: t('GUIDES.TITLE'), onClick: () => go({ screen: 'guides', slug }) });
      if (guideSlug) list.push({ label: guideSlug, onClick: () => go({ screen: 'guide', slug, guideSlug }) });
      if (screen === 'guideRevision') list.push({ label: t('GUIDES.REVISION', { number: revision }) });
    }
    if (screen === 'data' || screen === 'dataModule') {
      list.push({ label: t('UX.SVC_TAB_ARCHITECTURE'), onClick: () => go({ screen: 'service', slug, search: 'tab=architecture' }) });
      list.push({ label: t('DATAMODEL.BREADCRUMB'), onClick: () => go(dataRoute(env, slug)) });
      if (props.route.moduleKey) list.push({ label: props.route.moduleKey, isCode: true });
    }
    if (screen === 'templates' || screen === 'template') {
      list.push({ label: t('GUIDES.TITLE'), onClick: () => go({ screen: 'guides', slug }) });
      list.push({ label: t('TEMPLATES.TITLE'), onClick: () => go({ screen: 'templates', slug }) });
      if (templateSlug) list.push({
        label: templateSlug, onClick: () => go({ screen: 'template', slug, templateScope, templateSlug }),
      });
      if (templateVersion !== undefined) list.push({ label: t('TEMPLATES.VERSION', { count: templateVersion }) });
    }

    if (props.route.endpointId) {
      const endpointId = props.route.endpointId;
      list.push({
        label: endpointLabel || `#${endpointId}`,
        isCode: true,
        onClick: () => openEndpoint(slug, endpointId),
      });
    }
    if (props.route.screen === 'endpointDeps') {
      list.push({ label: t('NAV.DEPENDENCIES') });
    }
    return list;
  }
}
