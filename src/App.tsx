import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { copyText } from '@/utils/clipboard';
import { Snackbar } from '@/components/common/Snackbar';
import { TopBar } from '@/components/layout/TopBar';
import { HubProvider } from '@/features/shell/HubContext';
import { HubShell } from '@/features/shell/HubShell';
import { routeToHash, useHashRoute } from '@/hooks/useHashRoute';
import { useAutoLogin } from '@/hooks/useAutoLogin';
import { useUiStore } from '@/stores/uiStore';
import { loginErrorOf } from '@/utils/session';

export default function App(): React.ReactElement {
  const { t } = useTranslation();
  const { route, navigate, setEnvironment } = useHashRoute();
  const theme = useUiStore((state) => state.theme);
  const toggleTheme = useUiStore((state) => state.toggleTheme);
  const message = useUiStore((state) => state.message);
  const dismiss = useUiStore((state) => state.dismiss);
  const notify = useUiStore((state) => state.notify);
  const isLinkCopied = useUiStore((state) => state.isLinkCopied);
  const flashLinkCopied = useUiStore((state) => state.flashLinkCopied);
  const setSearchOpen = useUiStore((state) => state.setSearchOpen);
  const setMenuOpen = useUiStore((state) => state.setMenuOpen);

  // Sin sesión vigente se manda a GitHub nada más abrir la app, en cualquier pantalla.
  useAutoLogin(notify);

  // Si el login con GitHub falló, el hub vuelve aquí con `?login_error=`: se dice y se limpia la URL.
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
        if (!document.querySelector('[aria-modal="true"]')) setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setSearchOpen]);

  // El enlace copiado es la URL completa, no el hash: es lo que se pega en Slack.
  const copyLink = (): void => {
    void copyText(window.location.href).then((isCopied) => {
      if (!isCopied) {
        notify(t('ENDPOINT.COPY_FAILED'), 'error');
        return;
      }
      flashLinkCopied();
      notify(t('ENDPOINT.LINK_COPIED'), 'success');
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
        onOpenSearch={() => setSearchOpen(true)}
        showSearch={route.screen !== 'home'}
        theme={theme}
        onToggleTheme={toggleTheme}
        onGoHome={() => navigate({ screen: 'home', env: route.env })}
        onOpenMenu={() => setMenuOpen(true)}
      />

      <HubProvider environment={route.env}>
        <HubShell route={route} navigate={navigate} />
      </HubProvider>

      <Snackbar message={message} onDismiss={dismiss} />
    </div>
  );
}
