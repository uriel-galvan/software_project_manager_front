import { useTranslation } from 'react-i18next';
import { routeToHash } from '@/hooks/useHashRoute';
import type { Environment } from '@/types/api';

export function ManualAreaNav({ env, active, service }: { env: Environment; active: 'manuals' | 'templates'; service?: string }): React.ReactElement {
  const { t } = useTranslation();
  return <nav className="hub-section-nav" aria-label={t('UX.MANUALS')}>
    <a href={`#${routeToHash({ env, screen: service ? 'guides' : 'globalGuides', slug: service })}`} aria-current={active === 'manuals' ? 'page' : undefined}>{t('UX.MANUALS')}</a>
    <a href={`#${routeToHash({ env, screen: service ? 'templates' : 'globalTemplates', slug: service })}`} aria-current={active === 'templates' ? 'page' : undefined}>{t('UX.TEMPLATES')}</a>
  </nav>;
}
