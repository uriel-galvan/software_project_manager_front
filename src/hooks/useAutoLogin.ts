/**
 * Al abrir la app, si el hub dice que no hay sesión vigente, manda a GitHub sin pedir un clic.
 * Con sesión no hace nada; tras un login fallido, un cierre de sesión a propósito o un intento
 * reciente, tampoco insiste.
 */
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { githubLoginUrl } from '@/api/client';
import { fetchMe } from '@/api/docs.api';
import { clearAttempt, isSuppressed, lastAttemptAt, markAttempt } from '@/utils/autoLogin';
import { canCreateService } from '@/utils/permissions';
import { shouldAutoLogin } from '@/utils/session';
import type { SnackbarSeverity } from '@/types/ui';

export function useAutoLogin(notify: (text: string, severity: SnackbarSeverity) => void): void {
  const { t } = useTranslation();

  useEffect(() => {
    const controller = new AbortController();
    fetchMe(controller.signal)
      .then((me) => {
        if (me.authenticated || canCreateService(me)) {
          clearAttempt();
          return;
        }
        const mustLogin = shouldAutoLogin({
          isKnown: true,
          isAuthenticated: false,
          isSuppressed: isSuppressed(),
          search: window.location.search,
          lastAttemptAt: lastAttemptAt(),
          now: Date.now(),
        });
        if (!mustLogin) return;
        markAttempt(Date.now());
        notify(t('DOCS.LOGIN_REDIRECTING'), 'warning');
        // Vuelve a la misma pantalla en la que estaba (el hash es la ruta del front).
        window.location.assign(githubLoginUrl(`/${window.location.hash}`));
      })
      .catch(() => undefined); // si el hub no responde, la app muestra sus propios errores
    return () => controller.abort();
  }, [notify, t]);
}
