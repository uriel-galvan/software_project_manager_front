/** SMART — arma la pantalla: miga de pan, ruta activa, panel de salud y paleta. */
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Breadcrumbs, type Crumb } from '@/components/layout/Breadcrumbs';
import { DocsPage } from '@/features/docs/DocsPage';
import { EndpointDetailPage } from '@/features/endpoint-detail/EndpointDetailPage';
import { GuideDetailPage } from '@/features/guides/GuideDetailPage';
import { GuidePreviewPage } from '@/features/guides/GuidePreviewPage';
import { GuidesHubPage } from '@/features/guides/GuidesHubPage';
import { useGuidesIndex } from '@/features/guides/GuidesIndexContext';
import { GuidesPage } from '@/features/guides/GuidesPage';
import { HealthPanel } from '@/features/health/HealthPanel';
import { SearchPalette } from '@/features/search/SearchPalette';
import { ServiceDetailPage } from '@/features/service-detail/ServiceDetailPage';
import { ServicesPage } from '@/features/services/ServicesPage';
import { StatesPage } from '@/features/system/StatesPage';
import { SystemPage } from '@/features/system/SystemPage';
import { EnvironmentEmpty } from './EnvironmentEmpty';
import { useHub, useServiceName } from './HubContext';
import type { Route, ThemeMode } from '@/types/ui';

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
  const guidesIndex = useGuidesIndex();
  const serviceName = useServiceName();
  const [endpointLabel, setEndpointLabel] = useState<string>('');
  // El título de la guía lo resuelve la pantalla; se guarda con su slug para no mostrar el de otra guía.
  const [guideLabel, setGuideLabel] = useState<{ slug: string; label: string }>({
    slug: '',
    label: '',
  });
  const onGuideLabel = useCallback((slug: string, label: string): void => {
    setGuideLabel((current) =>
      current.slug === slug && current.label === label ? current : { slug, label },
    );
  }, []);

  const env = props.route.env;
  const go = (partial: Partial<Route>): void =>
    props.navigate({ env, screen: 'services', ...partial });

  const openService = (slug: string): void => go({ screen: 'service', slug });
  // Quien llegó a las guías desde la pantalla global conserva esa miga mientras navega entre ellas.
  const origin = props.route.from;
  const openGuides = (slug: string): void => go({ screen: 'guides', slug, from: origin });
  const openGuide = (slug: string, guideSlug: string): void =>
    go({ screen: 'guide', slug, guideSlug, from: origin });
  const openRevision = (slug: string, guideSlug: string, revision: number): void =>
    go({ screen: 'guideRevision', slug, guideSlug, revision, from: origin });
  const openGuidesHub = (): void => go({ screen: 'guidesHub' });
  const openEndpoint = (slug: string, endpointId: number): void =>
    go({ screen: 'endpoint', slug, endpointId });
  const openDeps = (slug: string, endpointId: number): void =>
    go({ screen: 'endpointDeps', slug, endpointId });

  const crumbs = buildCrumbs();
  const activeTab =
    props.route.screen === 'states'
      ? 'states'
      : props.route.screen === 'system'
        ? 'system'
        : props.route.screen === 'docs'
          ? 'docs'
          : props.route.screen === 'guidesHub'
            ? 'guides'
            : null;

  const healthService = props.healthFor
    ? hub.services.find((service) => service.reg_slug === props.healthFor)
    : undefined;

  return (
    <>
      <Breadcrumbs
        crumbs={crumbs}
        activeTab={activeTab}
        guidesAttention={guidesIndex.attention}
        onGoGuides={openGuidesHub}
        onGoStates={() => go({ screen: 'states' })}
        onGoSystem={() => go({ screen: 'system' })}
        onGoDocs={() => go({ screen: 'docs' })}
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
          environment={env}
          onClose={props.onCloseSearch}
          onOpenEndpoint={(slug, endpointId) => {
            props.onCloseSearch();
            openEndpoint(slug, endpointId);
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
    if (props.route.screen === 'guidesHub') {
      return (
        <GuidesHubPage
          onOpenGuide={(slug, guideSlug) => go({ screen: 'guide', slug, guideSlug, from: 'guidesHub' })}
          onOpenServiceGuides={(slug) => go({ screen: 'guides', slug, from: 'guidesHub' })}
          onOpenDocs={() => go({ screen: 'docs' })}
        />
      );
    }

    // Las guías no dependen del tráfico del entorno: un enlace de preview del MCP debe abrir siempre.
    const guideScreen = renderGuideScreen();
    if (guideScreen) return guideScreen;

    if (hub.isEnvironmentEmpty) {
      return (
        <EnvironmentEmpty
          environment={env}
          onBackToProd={() => props.navigate({ ...props.route, env: 'prod' })}
        />
      );
    }

    if (props.route.screen === 'service' && props.route.slug) {
      return (
        <ServiceDetailPage
          key={props.route.slug}
          slug={props.route.slug}
          onOpenEndpoint={openEndpoint}
          onOpenService={openService}
          onOpenGuides={openGuides}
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

    return <ServicesPage onOpenService={openService} onOpenGuides={openGuides} />;
  }

  function renderGuideScreen(): React.ReactElement | null {
    const { screen, slug, guideSlug, revision } = props.route;
    if (!slug) return null;
    if (screen === 'guides') {
      return (
        <GuidesPage
          key={slug}
          slug={slug}
          onOpenGuide={(next) => openGuide(slug, next)}
        />
      );
    }
    if (screen === 'guide' && guideSlug) {
      return (
        <GuideDetailPage
          key={`${slug}/${guideSlug}`}
          slug={slug}
          guideSlug={guideSlug}
          onOpenRevision={(number) => openRevision(slug, guideSlug, number)}
          onBackToList={() => openGuides(slug)}
          onLabelResolved={onGuideLabel}
        />
      );
    }
    if (screen === 'guideRevision' && guideSlug && revision) {
      return (
        <GuidePreviewPage
          key={`${slug}/${guideSlug}/${revision}`}
          slug={slug}
          guideSlug={guideSlug}
          revision={revision}
          onOpenGuide={() => openGuide(slug, guideSlug)}
          onBackToList={() => openGuides(slug)}
          onLabelResolved={onGuideLabel}
        />
      );
    }
    return null;
  }

  function buildCrumbs(): Crumb[] {
    if (props.route.screen === 'states') return [{ label: t('NAV.STATES') }];
    if (props.route.screen === 'system') return [{ label: t('NAV.SYSTEM') }];
    if (props.route.screen === 'docs') return [{ label: t('NAV.DOCS') }];
    if (props.route.screen === 'guidesHub') return [{ label: t('NAV.GUIDES') }];
    if (props.route.from === 'guidesHub' && props.route.slug) return buildHubGuideCrumbs(props.route.slug);

    const list: Crumb[] = [
      { label: t('NAV.SERVICES'), onClick: () => go({ screen: 'services' }) },
    ];
    if (!props.route.slug) return list;

    const slug = props.route.slug;
    list.push({ label: serviceName(slug), onClick: () => openService(slug) });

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

    const guideSlug = props.route.guideSlug;
    if (props.route.screen === 'guides' || guideSlug) {
      list.push({
        label: t('NAV.GUIDES'),
        onClick: () => openGuides(slug),
      });
    }
    if (guideSlug) {
      list.push({
        label: guideLabel.slug === guideSlug && guideLabel.label ? guideLabel.label : guideSlug,
        onClick: () => openGuide(slug, guideSlug),
      });
    }
    if (props.route.screen === 'guideRevision' && props.route.revision) {
      list.push({ label: t('GUIDES.REVISION_NUMBER', { number: props.route.revision }) });
    }
    return list;
  }

  /** Miga de las guías a las que se llegó desde la pantalla global: Guías / servicio / guía / revisión. */
  function buildHubGuideCrumbs(slug: string): Crumb[] {
    const { screen, guideSlug, revision } = props.route;
    const list: Crumb[] = [{ label: t('NAV.GUIDES'), onClick: openGuidesHub }];
    list.push(
      screen === 'guides'
        ? { label: serviceName(slug) }
        : { label: serviceName(slug), onClick: () => openGuides(slug) },
    );
    if (guideSlug) {
      list.push({
        label: guideLabel.slug === guideSlug && guideLabel.label ? guideLabel.label : guideSlug,
        onClick: () => openGuide(slug, guideSlug),
      });
    }
    if (screen === 'guideRevision' && revision) {
      list.push({ label: t('GUIDES.REVISION_NUMBER', { number: revision }) });
    }
    return list;
  }
}
