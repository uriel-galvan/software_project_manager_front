/** DUMB — punto de partida: enlaces a lo que se puede hacer en el hub. La pantalla completa llega con la fase de Inicio. */
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/common/Icon';
import { routeToHash } from '@/hooks/useHashRoute';
import type { Environment } from '@/types/api';
import type { Route } from '@/types/ui';

interface HomePageProps {
  env: Environment;
  /** Muestra «Documentar» solo a quien puede entregar documentación. */
  canDocument: boolean;
  onOpenSearch: () => void;
}

interface Shortcut {
  target: Route;
  icon: string;
  title: string;
  description: string;
}

export function HomePage({ env, canDocument, onOpenSearch }: HomePageProps): React.ReactElement {
  const { t } = useTranslation();
  const shortcuts: Shortcut[] = [
    { target: { screen: 'services', env }, icon: 'api', title: 'NAV.SERVICES', description: 'UX.HOME_SERVICES_DESC' },
    { target: { screen: 'technical', env }, icon: 'description', title: 'UX.TECHNICAL_NOTES', description: 'UX.HOME_NOTES_DESC' },
    { target: { screen: 'globalGuides', env }, icon: 'menu_book', title: 'UX.MANUALS', description: 'UX.HOME_GUIDES_DESC' },
    ...(canDocument ? [{ target: { screen: 'docs', env } as Route, icon: 'upload_file', title: 'UX.MANAGEMENT', description: 'UX.HOME_DOCUMENT_DESC' }] : []),
  ];
  return (
    <section className="hub-page">
      <div className="hub-page-heading">
        <h1>{t('UX.HOME')}</h1>
        <p>{t('UX.HOME_INTRO')}</p>
      </div>
      <button type="button" className="cp-btn hub-home-search" onClick={onOpenSearch}>
        <Icon name="search" />
        {t('UX.HOME_SEARCH')}
      </button>
      <ul className="hub-home-links" aria-label={t('UX.HOME_START')}>
        {shortcuts.map((shortcut) => (
          <li key={shortcut.title}>
            <a className="hub-home-link" href={`#${routeToHash(shortcut.target)}`}>
              <Icon name={shortcut.icon} size={22} />
              <span>
                <strong>{t(shortcut.title)}</strong>
                <span>{t(shortcut.description)}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
