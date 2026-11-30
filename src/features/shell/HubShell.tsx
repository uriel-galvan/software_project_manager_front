/** SMART — arma la pantalla: miga de pan, ruta activa, panel de salud y paleta. */
import { lazy, Suspense, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Breadcrumbs, type Crumb } from '@/components/layout/Breadcrumbs';
import { TableSkeleton } from '@/components/common/Skeleton';
import { DocsPage } from '@/features/docs/DocsPage';
import { EndpointDetailPage } from '@/features/endpoint-detail/EndpointDetailPage';
import { GuideDetailPage } from '@/features/guides/GuideDetailPage';
import { GuideRevisionPage } from '@/features/guides/GuideRevisionPage';
import { GlobalGuidesPage } from '@/features/guides/GlobalGuidesPage';
import { HealthPanel } from '@/features/health/HealthPanel';
import { NoteDetailPage } from '@/features/notes/NoteDetailPage';
import { NotesPage } from '@/features/notes/NotesPage';
import { SearchPalette } from '@/features/search/SearchPalette';
import { ServiceDetailPage } from '@/features/service-detail/ServiceDetailPage';
import { ServicesPage } from '@/features/services/ServicesPage';
import { StatesPage } from '@/features/system/StatesPage';
import { SystemPage } from '@/features/system/SystemPage';
import { canCreateService } from '@/utils/permissions';
import { EnvironmentEmpty } from './EnvironmentEmpty';
import { useHub, useServiceName } from './HubContext';
import type { Route, ThemeMode } from '@/types/ui';

const TemplatePage = lazy(() => import('@/features/templates/TemplatePage'));

interface HubShellProps {
  route: Route;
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
  const [endpointLabel, setEndpointLabel] = useState<string>('');

  const env = props.route.env;
  const go = (partial: Partial<Route>): void =>
    props.navigate({ env, screen: 'services', ...partial });

  const openService = (slug: string): void => go({ screen: 'service', slug });
  const openEndpoint = (slug: string, endpointId: number): void =>
    go({ screen: 'endpoint', slug, endpointId });
  const openDeps = (slug: string, endpointId: number): void =>
    go({ screen: 'endpointDeps', slug, endpointId });
  const openGuide = (slug: string, guideSlug: string): void =>
    go({ screen: 'guide', slug, guideSlug });

  const crumbs = buildCrumbs();
  const screen = props.route.screen;
  const activeTab = screen === 'states' || screen === 'system' || screen === 'docs'
    || screen === 'globalGuides' ? screen : screen === 'notes' || screen === 'note' ? 'notes' : null;

  const healthService = props.healthFor
    ? hub.services.find((service) => service.reg_slug === props.healthFor)
    : undefined;

  return (
    <>
      <Breadcrumbs
        crumbs={crumbs}
        activeTab={activeTab}
        onGoStates={() => go({ screen: 'states' })}
        onGoSystem={() => go({ screen: 'system' })}
        onGoDocs={() => go({ screen: 'docs' })}
        onGoGuides={() => go({ screen: 'globalGuides' })}
        onGoNotes={() => go({ screen: 'notes' })}
      />

      {renderScreen()}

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
    if (props.route.screen === 'states') return <StatesPage />;
    if (props.route.screen === 'system') return <SystemPage theme={props.theme} />;
    // Cargar documentación sirve justo cuando el entorno está vacío: es cómo se llena.
    if (props.route.screen === 'docs') return <DocsPage />;
    if (props.route.screen === 'globalGuides') return <GlobalGuidesPage key={`global-guides-${env}`} env={env} />;
    if (props.route.screen === 'notes') {
      return <NotesPage key={`notes-${env}-${props.route.slug ?? ''}`} env={env}
        initialService={props.route.slug} onServiceChange={(slug) => go({ screen: 'notes', slug: slug || undefined })} />;
    }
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
          onChangeGuidesTab={(show) => go({ screen: show ? 'guides' : 'service', slug })}
          onOpenEndpoint={openEndpoint}
          onOpenService={openService}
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
    if (props.route.screen === 'states') return [{ label: t('NAV.STATES') }];
    if (props.route.screen === 'system') return [{ label: t('NAV.SYSTEM') }];
    if (props.route.screen === 'docs') return [{ label: t('NAV.DOCS') }];
    if (props.route.screen === 'globalGuides') return [{ label: t('GUIDES.TITLE') }];
    if (props.route.screen === 'notes') return [{ label: t('NOTES.TITLE') }];
    if (props.route.screen === 'note') {
      return [
        { label: t('NOTES.TITLE'), onClick: () => go({ screen: 'notes' }) },
        { label: props.route.noteSlug ?? '', isCode: true },
      ];
    }

    const list: Crumb[] = [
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
