import { useTranslation } from 'react-i18next';
import { routeToHash } from '@/hooks/useHashRoute';
import { isNavigationLinkActive } from '@/utils/navigation';
import type { Route } from '@/types/ui';

interface NavigationProps {
  route: Route;
  onNavigate?: () => void;
  /** Solo una administradora del hub ve el bloque de administración y las páginas de referencia. */
  isAdmin?: boolean;
  /** Quien entrega documentación (SERVICE.DOCUMENT) o administra el hub ve «Documentar». */
  canDocument?: boolean;
}

export function AppNavigation({ route, onNavigate, isAdmin = false, canDocument = false }: NavigationProps): React.ReactElement {
  const { t } = useTranslation();
  // Un solo nivel: las pestañas de cada apartado viven dentro de su página.
  const link = (target: Omit<Route, 'env'>, label: string, child = false): React.ReactElement => {
    const full: Route = { ...target, env: route.env };
    const selected = isNavigationLinkActive(route, full);
    return <a key={label} className={child ? 'hub-nav-child' : 'hub-nav-parent'} href={`#${routeToHash(full)}`} aria-current={selected ? 'page' : undefined} onClick={onNavigate}>{t(label)}</a>;
  };
  return <nav aria-label={t('UX.MAIN_NAV')} className="hub-nav">
    <div className="hub-nav-group">{link({ screen: 'home' }, 'UX.HOME')}</div>
    <div className="hub-nav-group" role="group" aria-labelledby="hub-nav-explore">
      <span id="hub-nav-explore" className="hub-nav-heading">{t('UX.EXPLORE')}</span>
      {link({ screen: 'services' }, 'NAV.SERVICES')}
      {link({ screen: 'technical' }, 'UX.TECHNICAL_NOTES')}
    </div>
    <div className="hub-nav-group">{link({ screen: 'globalGuides' }, 'UX.MANUALS')}</div>
    {isAdmin || canDocument ? <div className="hub-nav-group">{link({ screen: 'docs' }, 'UX.MANAGEMENT')}</div> : null}
    {isAdmin ? <div className="hub-nav-group" role="group" aria-labelledby="hub-nav-admin">
      <span id="hub-nav-admin" className="hub-nav-heading">{t('UX.ADMINISTRATION')}</span>
      {link({ screen: 'access', search: 'tab=people' }, 'NAV.ACCESS')}
      {link({ screen: 'access', search: 'tab=connections' }, 'UX.CONNECTIONS')}
    </div> : null}
    {isAdmin ? <details className="hub-nav-reference">
      <summary>{t('UX.HELP')}</summary>
      {link({ screen: 'states' }, 'NAV.STATES', true)}
      {link({ screen: 'system' }, 'NAV.SYSTEM', true)}
    </details> : null}
  </nav>;
}
