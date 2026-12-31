/**
 * Fachada del estado compartido por entorno.
 *
 * El catálogo, el grafo y la salud viven en `hubStore` y se leen una vez por
 * entorno: pedirlos de nuevo en cada ficha haría que la misma cifra apareciera
 * distinta según por dónde entraste. `useHub()` conserva la forma de siempre
 * mientras las pantallas migran a selectores del store (ver docs/plan-estado-zustand.md).
 */
import { useCallback, useEffect, useMemo } from 'react';
import { buildHubView, type HubView } from '@/stores/hubView';
import { DEFAULT_WINDOW_DAYS, useHubStore } from '@/stores/hubStore';
import { useUiStore } from '@/stores/uiStore';
import type { Environment } from '@/types/api';
import type { SnackbarSeverity } from '@/types/ui';

export { DEFAULT_WINDOW_DAYS };

export interface HubContextValue extends HubView {
  setWindowDays: (days: number) => void;
  reload: () => void;
  openHealthPanel: (slug: string) => void;
  notify: (text: string, severity: SnackbarSeverity) => void;
}

export function useHub(): HubContextValue {
  const environment = useHubStore((s) => s.environment);
  const me = useHubStore((s) => s.me);
  const windowDays = useHubStore((s) => s.windowDays);
  const bundle = useHubStore((s) => s.bundle);
  const isLoading = useHubStore((s) => s.isLoading);
  const error = useHubStore((s) => s.error);
  const notify = useUiStore((s) => s.notify);
  const openHealthPanel = useUiStore((s) => s.openHealthPanel);
  const setWindowDays = useHubStore((s) => s.setWindowDays);
  const reload = useHubStore((s) => s.reload);

  const view = useMemo(
    () => buildHubView({ environment, me, windowDays, bundle, isLoading, error }),
    [environment, me, windowDays, bundle, isLoading, error],
  );

  return useMemo(
    () => ({ ...view, setWindowDays, reload, notify, openHealthPanel }),
    [view, setWindowDays, reload, notify, openHealthPanel],
  );
}

interface HubProviderProps {
  environment: Environment;
  children: React.ReactNode;
}

/** Dispara las cargas del store; ya no reparte datos por contexto. */
export function HubProvider({
  environment,
  children,
}: HubProviderProps): React.ReactElement {
  const load = useHubStore((s) => s.load);
  const loadMe = useHubStore((s) => s.loadMe);

  useEffect(() => {
    void load(environment);
  }, [environment, load]);

  useEffect(() => {
    void loadMe();
  }, [loadMe]);

  return <>{children}</>;
}

/** Nombre legible de un servicio; cae al slug cuando el catálogo no lo trae. */
export function useServiceName(): (slug: string) => string {
  const services = useHubStore((s) => s.bundle?.services);
  return useCallback(
    (slug: string): string =>
      services?.find((service) => service.reg_slug === slug)?.reg_name || slug,
    [services],
  );
}
