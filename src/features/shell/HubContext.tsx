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
  const handlers = useHubStore((s) => s.handlers);
  const setWindowDays = useHubStore((s) => s.setWindowDays);
  const reload = useHubStore((s) => s.reload);

  const view = useMemo(
    () => buildHubView({ environment, me, windowDays, bundle, isLoading, error }),
    [environment, me, windowDays, bundle, isLoading, error],
  );

  return useMemo(
    () => ({ ...view, setWindowDays, reload, ...handlers }),
    [view, setWindowDays, reload, handlers],
  );
}

interface HubProviderProps {
  environment: Environment;
  openHealthPanel: (slug: string) => void;
  notify: (text: string, severity: SnackbarSeverity) => void;
  children: React.ReactNode;
}

/** Dispara las cargas del store y le entrega los avisos de la app; ya no reparte datos por contexto. */
export function HubProvider({
  environment,
  openHealthPanel,
  notify,
  children,
}: HubProviderProps): React.ReactElement {
  const load = useHubStore((s) => s.load);
  const loadMe = useHubStore((s) => s.loadMe);
  const setHandlers = useHubStore((s) => s.setHandlers);

  useEffect(() => {
    setHandlers({ openHealthPanel, notify });
  }, [openHealthPanel, notify, setHandlers]);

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
