import { useTranslation } from 'react-i18next';
import { routeToHash } from '@/hooks/useHashRoute';
import { isNavigationLinkActive } from '@/utils/navigation';
import type { Route, ScreenName } from '@/types/ui';

interface NavigationProps { route: Route; onNavigate?: () => void; /** Solo una administradora del hub ve el panel de accesos. */ canManageAccess?: boolean }

export function AppNavigation({ route, onNavigate, canManageAccess = false }: NavigationProps): React.ReactElement {
  const { t } = useTranslation();
  const link = (screen: ScreenName, label: string, search?: string, child = false): React.ReactElement => {
    const target: Route = { screen, env: route.env, ...(search ? { search } : {}) };
    const selected = isNavigationLinkActive(route, target, child);
    return <a key={label} className={child ? 'hub-nav-child' : 'hub-nav-parent'} href={`#${routeToHash(target)}`} aria-current={selected ? (child ? 'page' : 'location') : undefined} onClick={onNavigate}>{t(label)}</a>;
  };
  return <nav aria-label={t('UX.MAIN_NAV')}>
    <div className="hub-nav-group">{link('services', 'NAV.SERVICES')}</div>
    <div className="hub-nav-group">{link('technical', 'UX.TECHNICAL')}{link('technical', 'UX.ENDPOINTS', undefined, true)}{link('technical', 'UX.MODULES', 'section=modules', true)}{link('notes', 'UX.TECHNICAL_NOTES', undefined, true)}</div>
    <div className="hub-nav-group">{link('globalGuides', 'UX.MANUALS')}{link('globalTemplates', 'UX.TEMPLATES', undefined, true)}</div>
    <div className="hub-nav-group">{link('docs', 'UX.MANAGEMENT')}{canManageAccess ? link('access', 'NAV.ACCESS', undefined, true) : null}</div>
    <details className="hub-nav-reference"><summary>{t('UX.REFERENCE')}</summary>{link('states', 'NAV.STATES', undefined, true)}{link('system', 'NAV.SYSTEM', undefined, true)}</details>
  </nav>;
}
