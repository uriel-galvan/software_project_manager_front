/** DUMB — «Por dónde empezar»: tres tareas con su acceso directo. «Documentar» solo para quien puede entregar documentación. */
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/common/Icon';
import { routeToHash } from '@/hooks/useHashRoute';
import type { Environment } from '@/types/api';
import type { Route } from '@/types/ui';

interface HomeStartProps {
  env: Environment;
  serviceCount: number;
  canDocument: boolean;
}

interface StartCard {
  id: string;
  target: Route;
  icon: string;
  tone: 'info' | 'success' | 'warning';
  title: string;
  body: string;
  cta: string;
  count?: number;
}

export function HomeStart({ env, serviceCount, canDocument }: HomeStartProps): React.ReactElement {
  const { t } = useTranslation();
  const cards: StartCard[] = [
    { id: 'explore', target: { screen: 'services', env }, icon: 'grid_view', tone: 'info', title: 'UX.HOME_EXPLORE_TITLE', body: 'UX.HOME_EXPLORE_BODY', cta: 'UX.HOME_EXPLORE_CTA', count: serviceCount },
    { id: 'guides', target: { screen: 'globalGuides', env }, icon: 'menu_book', tone: 'success', title: 'UX.HOME_GUIDES_TITLE', body: 'UX.HOME_GUIDES_BODY', cta: 'UX.HOME_GUIDES_CTA' },
    ...(canDocument ? [{ id: 'document', target: { screen: 'docs', env } as Route, icon: 'upload_file', tone: 'warning' as const, title: 'UX.HOME_DOCUMENT_TITLE', body: 'UX.HOME_DOCUMENT_BODY', cta: 'UX.HOME_DOCUMENT_CTA' }] : []),
  ];
  return (
    <section aria-labelledby="hub-home-start">
      <h2 id="hub-home-start" className="hub-home-heading">{t('UX.HOME_START')}</h2>
      <ul className="hub-home-start">
        {cards.map((card) => (
          <li key={card.id} className="hub-home-card hub-home-start-card">
            <span className={`hub-home-tile hub-home-tile--${card.tone}`}><Icon name={card.icon} size={24} /></span>
            <h3>{t(card.title)}</h3>
            <p>{t(card.body)}</p>
            <a href={`#${routeToHash(card.target)}`}>{t(card.cta, { count: card.count })} <span aria-hidden="true">→</span></a>
          </li>
        ))}
      </ul>
    </section>
  );
}
