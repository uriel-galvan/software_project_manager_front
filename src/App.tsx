import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { copyText } from '@/utils/clipboard';
import { Snackbar } from '@/components/common/Snackbar';
import { TopBar } from '@/components/layout/TopBar';
import { HubProvider } from '@/features/shell/HubContext';
import { HubShell } from '@/features/shell/HubShell';
import { routeToHash, useHashRoute } from '@/hooks/useHashRoute';
import { useAutoLogin } from '@/hooks/useAutoLogin';
import { useSnackbar } from '@/hooks/useSnackbar';
import { useTheme } from '@/hooks/useTheme';
import { loginErrorOf } from '@/utils/session';

export default function App(): React.ReactElement {
  const { t } = useTranslation();
  const { route, navigate, setEnvironment } = useHashRoute();
  const { theme, toggleTheme } = useTheme();
  const snackbar = useSnackbar();

  const [healthFor, setHealthFor] = useState<string | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [isLinkCopied, setIsLinkCopied] = useState<boolean>(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const openHealthPanel = useCallback((slug: string): void => setHealthFor(slug), []);

  // Sin sesión vigente se manda a GitHub nada más abrir la app, en cualquier pantalla.
  useAutoLogin(snackbar.notify);

  // Si el login con GitHub falló, el hub vuelve aquí con `?login_error=`: se dice y se limpia la URL.
  const { notify } = snackbar;
  useEffect(() => {
    const error = loginErrorOf(window.location.search);
    if (!error) return;
    notify(t(`DOCS.LOGIN_ERROR_${error.toUpperCase()}`), 'error');
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.hash}`);
  }, [notify, t]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (!document.querySelector('[aria-modal="true"]')) setIsSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // El enlace copiado es la URL completa, no el hash: es lo que se pega en Slack.
  const copyLink = (): void => {
    void copyText(window.location.href).then((isCopied) => {
      if (!isCopied) {
        snackbar.notify(t('ENDPOINT.COPY_FAILED'), 'error');
        return;
      }
      setIsLinkCopied(true);
      snackbar.notify(t('ENDPOINT.LINK_COPIED'), 'success');
      window.setTimeout(() => setIsLinkCopied(false), 2000);
    });
  };

  return (
    <div className="hub-app">
      <a className="hub-skip" href="#hub-main" onClick={event => { event.preventDefault(); document.getElementById('hub-main')?.focus(); }}>{t('UX.SKIP')}</a>
      <TopBar
        environment={route.env}
        onEnvironmentChange={setEnvironment}
        hash={routeToHash(route)}
        isLinkCopied={isLinkCopied}
        onCopyLink={copyLink}
        onOpenSearch={() => setIsSearchOpen(true)}
        showSearch={route.screen !== 'home'}
        theme={theme}
        onToggleTheme={toggleTheme}
        onGoHome={() => navigate({ screen: 'home', env: route.env })}
        onOpenMenu={() => setIsMenuOpen(true)}
      />

      <HubProvider
        environment={route.env}
        openHealthPanel={openHealthPanel}
        notify={snackbar.notify}
      >
        <HubShell
          route={route}
          theme={theme}
          healthFor={healthFor}
          isSearchOpen={isSearchOpen}
          onCloseHealth={() => setHealthFor(null)}
          onCloseSearch={() => setIsSearchOpen(false)}
          navigate={navigate}
          isMenuOpen={isMenuOpen}
          onCloseMenu={() => setIsMenuOpen(false)}
        />
      </HubProvider>

      <Snackbar message={snackbar.message} onDismiss={snackbar.dismiss} />
    </div>
  );
}
