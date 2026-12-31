/**
 * Selectores del estado compartido del hub. Cada pantalla pide solo lo que usa:
 * así no se vuelve a pintar cuando cambia algo que no lee, y no hace falta pasar
 * nada por props ni por contexto (ver docs/plan-estado-zustand.md).
 */
import { useCallback, useEffect } from 'react';
import { buildHubView, type HubView } from './hubView';
import { useHubStore } from './hubStore';
import { useUiStore } from './uiStore';
import type { ApiError } from '@/api/client';
import type { Environment, Me, ServiceSummary } from '@/types/api';

const NO_SERVICES: ServiceSummary[] = [];

export function useEnvironment(): Environment {
  return useHubStore((s) => s.environment);
}

export function useMe(): Me | null {
  return useHubStore((s) => s.me);
}

export function useServices(): ServiceSummary[] {
  return useHubStore((s) => s.bundle?.services ?? NO_SERVICES);
}

export function useWindowDays(): number {
  return useHubStore((s) => s.windowDays);
}

export function useSetWindowDays(): (days: number) => void {
  return useHubStore((s) => s.setWindowDays);
}

export function useReload(): () => void {
  return useHubStore((s) => s.reload);
}

export function useHubLoading(): boolean {
  return useHubStore((s) => s.isLoading);
}

export function useHubError(): ApiError | null {
  return useHubStore((s) => s.error);
}

export function useNotify(): ReturnType<typeof useUiStore.getState>['notify'] {
  return useUiStore((s) => s.notify);
}

export function useOpenHealthPanel(): (slug: string) => void {
  return useUiStore((s) => s.openHealthPanel);
}

/** Nombre legible de un servicio; cae al slug cuando el catálogo no lo trae. */
export function useServiceName(): (slug: string) => string {
  const services = useServices();
  return useCallback(
    (slug: string): string =>
      services.find((service) => service.reg_slug === slug)?.reg_name || slug,
    [services],
  );
}

type ViewInput = Parameters<typeof buildHubView>[0];

let lastInput: ViewInput | null = null;
let lastView: HubView | null = null;

function sameInput(a: ViewInput, b: ViewInput): boolean {
  return (
    a.environment === b.environment && a.me === b.me && a.windowDays === b.windowDays &&
    a.bundle === b.bundle && a.isLoading === b.isLoading && a.error === b.error
  );
}

/** Vista derivada (filas, salud, tráfico). Se calcula una vez por cambio y la comparten todas las pantallas. */
export function useHubView(): HubView {
  const environment = useHubStore((s) => s.environment);
  const me = useHubStore((s) => s.me);
  const windowDays = useHubStore((s) => s.windowDays);
  const bundle = useHubStore((s) => s.bundle);
  const isLoading = useHubStore((s) => s.isLoading);
  const error = useHubStore((s) => s.error);
  const input: ViewInput = { environment, me, windowDays, bundle, isLoading, error };
  if (!lastInput || !lastView || !sameInput(lastInput, input)) {
    lastInput = input;
    lastView = buildHubView(input);
  }
  return lastView;
}

/** Dispara las cargas del hub cuando cambia el entorno. Se monta una sola vez en la raíz. */
export function useHubBootstrap(environment: Environment): void {
  const load = useHubStore((s) => s.load);
  const loadMe = useHubStore((s) => s.loadMe);
  useEffect(() => {
    void load(environment);
  }, [environment, load]);
  useEffect(() => {
    void loadMe();
  }, [loadMe]);
}
