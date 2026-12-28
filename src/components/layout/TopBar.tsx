import { HelpHint } from '@/features/help/HelpHint';
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/common/Icon';
import { setLanguage, type Language } from '@/i18n';
import type { Environment } from '@/types/api';
import type { ThemeMode } from '@/types/ui';

interface TopBarProps {
  environment: Environment;
  onEnvironmentChange: (env: Environment) => void;
  hash: string;
  isLinkCopied: boolean;
  onCopyLink: () => void;
  onOpenSearch: () => void;
  /** Inicio tiene su propio buscador central: la barra no repite el campo. */
  showSearch?: boolean;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onGoHome: () => void;
  onOpenMenu?: () => void;
}

export function TopBar(props: TopBarProps): React.ReactElement {
  const { t, i18n } = useTranslation();
  const language: Language = i18n.language.startsWith('en') ? 'en' : 'es';
  return (
    <header className="hub-topbar" data-env={props.environment}>
      <button
        className="cp-btn cp-btn--ghost hub-menu-toggle"
        type="button"
        onClick={props.onOpenMenu}
        aria-label={t('UX.OPEN_MENU')}
      >
        <Icon name="menu" />
        {t('UX.MENU')}
      </button>
      <button type="button" className="hub-brand" onClick={props.onGoHome}>
        <Icon name="hub" size={22} />
        <strong>{t('UX.BRAND')}</strong>
        <span>/ {t('COMMON.APP_NAME')}</span>
      </button>
      {props.showSearch === false ? null : (
        <button
          type="button"
          className="cp-btn hub-search-trigger"
          aria-haspopup="dialog"
          aria-label={t('SEARCH.TITLE')}
          onClick={props.onOpenSearch}
        >
          <Icon name="search" />
          <span>{t('SEARCH.TOP_PLACEHOLDER')}</span>
          <kbd className="hub-kbd">{t('SEARCH.SHORTCUT')}</kbd>
        </button>
      )}
      <div className="hub-topbar-tools">
        <label className="hub-environment">
          <span>{t('UX.ENVIRONMENT')}</span>
          <HelpHint term="environment" env={props.environment} />
          <select
            className="cp-select"
            aria-label={t('UX.ENVIRONMENT')}
            value={props.environment}
            onChange={(event) => props.onEnvironmentChange(event.target.value as Environment)}
          >
            <option value="dev">dev</option>
            <option value="staging">staging</option>
            <option value="prod">prod</option>
          </select>
        </label>
        <button
          type="button"
          className="cp-btn cp-btn--ghost cp-btn--icon"
          aria-label={t('UX.COPY_LINK')}
          title={props.hash}
          onClick={props.onCopyLink}
        >
          <Icon name={props.isLinkCopied ? 'check' : 'link'} />
        </button>
        <label>
          <span className="hub-sr-only">{t('UX.LANGUAGE')}</span>
          <select
            aria-label={t('UX.LANGUAGE')}
            className="cp-select"
            value={language}
            onChange={(event) => setLanguage(event.target.value as Language)}
          >
            <option value="es">ES</option>
            <option value="en">EN</option>
          </select>
        </label>
        <button
          type="button"
          className="cp-btn cp-btn--ghost cp-btn--icon"
          aria-label={t('COMMON.TOGGLE_THEME')}
          aria-pressed={props.theme === 'dark'}
          onClick={props.onToggleTheme}
        >
          <Icon name={props.theme === 'dark' ? 'dark_mode' : 'light_mode'} />
        </button>
      </div>
    </header>
  );
}
