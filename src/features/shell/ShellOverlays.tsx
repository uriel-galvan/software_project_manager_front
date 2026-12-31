/** SMART — menú móvil, panel de salud y paleta de búsqueda; su estado vive en `uiStore`. */
import { useTranslation } from 'react-i18next';
import { AppNavigation } from '@/components/layout/AppNavigation';
import { Modal } from '@/components/common/Modal';
import { HealthPanel } from '@/features/health/HealthPanel';
import { SearchPalette } from '@/features/search/SearchPalette';
import { useUiStore } from '@/stores/uiStore';
import { canSeeDocumentar } from '@/utils/navigation';
import { isHubAdmin } from '@/utils/permissions';
import type { Route } from '@/types/ui';
import { useHubView, useMe, useServices } from '@/stores/hubSelectors';

interface ShellOverlaysProps {
  route: Route;
  pendingPeople: number;
  onOpenService: (slug: string) => void;
  onOpenEndpoint: (slug: string, endpointId: number) => void;
  onOpenGuide: (slug: string, guideSlug: string) => void;
}

export function ShellOverlays(props: ShellOverlaysProps): React.ReactElement {
  const { t } = useTranslation();
  const me = useMe();
  const services = useServices();
  const { healthOf } = useHubView();
  const isMenuOpen = useUiStore((state) => state.isMenuOpen);
  const healthFor = useUiStore((state) => state.healthFor);
  const isSearchOpen = useUiStore((state) => state.isSearchOpen);
  const setMenuOpen = useUiStore((state) => state.setMenuOpen);
  const setSearchOpen = useUiStore((state) => state.setSearchOpen);
  const closeHealthPanel = useUiStore((state) => state.closeHealthPanel);

  const healthService = healthFor
    ? services.find((service) => service.reg_slug === healthFor)
    : undefined;

  return (
    <>
      {isMenuOpen ? (
        <Modal size="sm" ariaLabel={t('UX.MENU')} header={<strong>{t('COMMON.APP_NAME')}</strong>} onClose={() => setMenuOpen(false)}>
          <AppNavigation route={props.route} onNavigate={() => setMenuOpen(false)} isAdmin={isHubAdmin(me)} canDocument={canSeeDocumentar(me)} pendingPeople={props.pendingPeople} />
        </Modal>
      ) : null}

      {healthFor ? (
        <HealthPanel
          slug={healthFor}
          name={healthService?.reg_name || healthFor}
          team={healthService?.reg_owner_team ?? ''}
          view={healthOf(healthFor)}
          onClose={closeHealthPanel}
          onGoToService={() => {
            closeHealthPanel();
            props.onOpenService(healthFor);
          }}
        />
      ) : null}

      {isSearchOpen ? (
        <SearchPalette
          key={`search-${props.route.env}`}
          environment={props.route.env}
          onClose={() => setSearchOpen(false)}
          onOpenService={(slug) => {
            setSearchOpen(false);
            props.onOpenService(slug);
          }}
          onOpenEndpoint={(slug, endpointId) => {
            setSearchOpen(false);
            props.onOpenEndpoint(slug, endpointId);
          }}
          onOpenGuide={(slug, guideSlug) => {
            setSearchOpen(false);
            props.onOpenGuide(slug, guideSlug);
          }}
        />
      ) : null}
    </>
  );
}
