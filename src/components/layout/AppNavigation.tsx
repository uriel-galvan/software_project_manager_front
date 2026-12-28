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
  /** Personas esperando aprobación: se muestra como insignia en «Personas y accesos». */
  pendingPeople?: number;
}

export function AppNavigation({ route, onNavigate, isAdmin = false, canDocument = false, pendingPeople = 0 }: NavigationProps): React.ReactElement {
  const { t } = useTranslation();
  // Un solo nivel: las pestañas de cada apartado viven dentro de su página.
  const link = (target: Omit<Route, 'env'>, label: string, child = false, badge = 0): React.ReactElement => {
    const full: Route = { ...target, env: route.env };
    const selected = isNavigationLinkActive(route, full);
    return <a key={label} className={child ? 'hub-nav-child' : 'hub-nav-parent'} href={`#${routeToHash(full)}`} aria-current={selected ? 'page' : undefined} onClick={onNavigate}>{t(label)}{badge > 0 ? <span className="hub-nav-badge" aria-label={t('UX.PEOPLE_PENDING_BADGE', { count: badge })}>{badge}</span> : null}</a>;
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
      {link({ screen: 'access', search: 'tab=people' }, 'NAV.ACCESS', false, pendingPeople)}
      {link({ screen: 'registry' }, 'UX.REGISTRY')}
      {link({ screen: 'access', search: 'tab=connections' }, 'UX.CONNECTIONS')}
    </div> : null}
    <div className="hub-nav-group hub-nav-footer">{link({ screen: 'help' }, 'UX.HELP')}</div>
  </nav>;
}
