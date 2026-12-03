import { useTranslation } from 'react-i18next';
import { routeToHash } from '@/hooks/useHashRoute';
import { isNavigationLinkActive } from '@/utils/navigation';
import type { Route, ScreenName } from '@/types/ui';

interface NavigationProps {
  route: Route;
  onNavigate?: () => void;
  /** Solo una administradora del hub ve el bloque de administración y las páginas de referencia. */
  isAdmin?: boolean;
}

export function AppNavigation({ route, onNavigate, isAdmin = false }: NavigationProps): React.ReactElement {
  const { t } = useTranslation();
  // Un solo nivel: Endpoints/Módulos/Notas y Manuales/Plantillas son pestañas dentro de su página.
  const link = (screen: ScreenName, label: string, child = false): React.ReactElement => {
    const target: Route = { screen, env: route.env };
    const selected = isNavigationLinkActive(route, target);
    return <a key={label} className={child ? 'hub-nav-child' : 'hub-nav-parent'} href={`#${routeToHash(target)}`} aria-current={selected ? (child ? 'page' : 'location') : undefined} onClick={onNavigate}>{t(label)}</a>;
  };
  return <nav aria-label={t('UX.MAIN_NAV')}>
    <div className="hub-nav-group">{link('services', 'NAV.SERVICES')}</div>
    <div className="hub-nav-group">{link('technical', 'UX.TECHNICAL')}</div>
    <div className="hub-nav-group">{link('globalGuides', 'UX.MANUALS')}</div>
    <div className="hub-nav-group">{link('docs', 'UX.MANAGEMENT')}</div>
    {isAdmin ? <div className="hub-nav-group" role="group" aria-labelledby="hub-nav-admin"><span id="hub-nav-admin" className="hub-nav-heading">{t('UX.ADMINISTRATION')}</span>{link('access', 'NAV.ACCESS')}</div> : null}
    {isAdmin ? <details className="hub-nav-reference"><summary>{t('UX.REFERENCE')}</summary>{link('states', 'NAV.STATES', true)}{link('system', 'NAV.SYSTEM', true)}</details> : null}
  </nav>;
}
