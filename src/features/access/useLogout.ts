/** Cerrar sesión: sale del hub y de Keycloak, y no vuelve a entrar solo en esta pestaña. */
import { useCallback } from 'react';
import { logout } from '@/api/docs.api';
import { ApiError } from '@/api/client';
import { suppress } from '@/utils/autoLogin';
import type { SnackbarSeverity } from '@/types/ui';

export function useLogout(notify: (text: string, severity: SnackbarSeverity) => void): () => void {
  return useCallback((): void => {
    logout()
      .then(({ logout_url: logoutUrl }) => {
        suppress(); // cerró sesión a propósito: no se vuelve a entrar solo en esta pestaña
        window.location.assign(logoutUrl);
      })
      .catch((cause: unknown) => notify(cause instanceof ApiError ? cause.message : String(cause), 'error'));
  }, [notify]);
}
