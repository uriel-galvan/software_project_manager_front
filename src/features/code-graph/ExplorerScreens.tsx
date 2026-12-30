/** DUMB — el título del Explorador de código y el selector de pantalla (mapa de módulos, módulos, flujos). */
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/common/Icon';

export type ExplorerScreen = 'map' | 'modules' | 'flows';
const SCREENS: ReadonlyArray<[ExplorerScreen, string]> = [
  ['map', 'account_tree'], ['modules', 'view_list'], ['flows', 'alt_route'],
];

/** La pantalla vive en la URL (`?screen=modules|flows`); sin ella, el mapa. */
export function parseScreen(value: string | null): ExplorerScreen {
  return value === 'modules' || value === 'flows' ? value : 'map';
}

interface ExplorerScreensProps {
  screen: ExplorerScreen;
  onChange: (screen: ExplorerScreen) => void;
}

export function ExplorerScreens({ screen, onChange }: ExplorerScreensProps): React.ReactElement {
  const { t } = useTranslation();
  return (
    <div className="cg-explorer-head">
      <h2 className="cg-explorer-title">{t('UX.EXPLORER_TITLE')}</h2>
      <div className="cg-switch" role="group" aria-label={t('UX.EXPLORER_SCREENS_ARIA')}>
        {SCREENS.map(([value, icon]) => (
          <button key={value} type="button" className={`cg-switch-option${screen === value ? ' is-active' : ''}`}
            aria-pressed={screen === value} onClick={() => onChange(value)} data-testid={`screen-${value}`}>
            <Icon name={icon} size={16} />
            {t(`UX.EXPLORER_SCREEN_${value.toUpperCase()}`)}
          </button>
        ))}
      </div>
    </div>
  );
}
