import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import type { Route } from '@/types/ui';

/** Sólo protege edición pendiente; no modifica el control de acceso. */
export function usePendingChanges(isDirty: boolean, shouldGuard?: (next: Route) => boolean): void {
  const { t } = useTranslation();
  useEffect(() => {
    if (!isDirty) return;
    const beforeNavigate = (event: Event): void => {
      const next = (event as CustomEvent<Route>).detail;
      if (shouldGuard && !shouldGuard(next)) return;
      if (!window.confirm(t('UX.DISCARD_CHANGES'))) event.preventDefault();
    };
    const beforeUnload = (event: BeforeUnloadEvent): void => { event.preventDefault(); event.returnValue = ''; };
    window.addEventListener('hub:before-navigate', beforeNavigate);
    window.addEventListener('beforeunload', beforeUnload);
    return () => {
      window.removeEventListener('hub:before-navigate', beforeNavigate);
      window.removeEventListener('beforeunload', beforeUnload);
    };
  }, [isDirty, shouldGuard, t]);
}
