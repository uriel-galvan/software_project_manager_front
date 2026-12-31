/**
 * Store de selección del modelo de datos: filtros, modelo elegido, módulo desplegado y pestaña.
 *
 * Antes cada pantalla lo guardaba en un useState y se perdía al cambiar entre «Código» y «Datos» o al
 * volver desde otra ficha. Ahora vive por alcance (entorno/servicio y entorno/servicio/módulo), así que
 * al regresar la pantalla queda como se dejó. Es memoria de la sesión: lo que se comparte por enlace
 * sigue en el hash de la ruta.
 */
import { create } from 'zustand';
import type { ModelFilters } from '@/types/datamodel';
import { EMPTY_MODEL_FILTERS } from '@/utils/datamodel';

export type ModuleTab = 'models' | 'diagram' | 'meaning' | 'relations';

export interface ServiceSelection {
  filters: ModelFilters;
  selectedModel: string | null;
  openModuleKey: string | null;
}

export interface ModuleSelection {
  selectedModel: string | null;
  tab: ModuleTab;
}

export const DEFAULT_SERVICE_SELECTION: ServiceSelection = {
  filters: EMPTY_MODEL_FILTERS,
  selectedModel: null,
  openModuleKey: null,
};
export const DEFAULT_MODULE_SELECTION: ModuleSelection = { selectedModel: null, tab: 'models' };

/** Alcance de un servicio en un entorno. */
export const serviceScope = (environment: string, slug: string): string => `${environment}/${slug}`;
/** Alcance de un módulo de un servicio en un entorno. */
export const moduleScope = (environment: string, slug: string, moduleKey: string): string =>
  `${environment}/${slug}/${moduleKey}`;

interface SelectionState {
  services: Record<string, ServiceSelection>;
  modules: Record<string, ModuleSelection>;
  patchService: (scope: string, patch: Partial<ServiceSelection>) => void;
  patchModule: (scope: string, patch: Partial<ModuleSelection>) => void;
  reset: () => void;
}

export const useSelectionStore = create<SelectionState>()((set) => ({
  services: {},
  modules: {},
  patchService: (scope, patch) =>
    set((state) => ({
      services: { ...state.services, [scope]: { ...(state.services[scope] ?? DEFAULT_SERVICE_SELECTION), ...patch } },
    })),
  patchModule: (scope, patch) =>
    set((state) => ({
      modules: { ...state.modules, [scope]: { ...(state.modules[scope] ?? DEFAULT_MODULE_SELECTION), ...patch } },
    })),
  reset: () => set({ services: {}, modules: {} }),
}));

/** Selección de un servicio y sus acciones; sin selección previa devuelve los valores por defecto. */
export function useServiceSelection(scope: string): ServiceSelection & {
  setFilters: (filters: ModelFilters) => void;
  setSelectedModel: (label: string | null) => void;
  setOpenModuleKey: (moduleKey: string | null) => void;
} {
  const selection = useSelectionStore((state) => state.services[scope] ?? DEFAULT_SERVICE_SELECTION);
  const patch = useSelectionStore((state) => state.patchService);
  return {
    ...selection,
    setFilters: (filters) => patch(scope, { filters }),
    setSelectedModel: (selectedModel) => patch(scope, { selectedModel }),
    setOpenModuleKey: (openModuleKey) => patch(scope, { openModuleKey }),
  };
}

/** Selección de un módulo y sus acciones. */
export function useModuleSelection(scope: string): ModuleSelection & {
  setSelectedModel: (label: string | null) => void;
  setTab: (tab: ModuleTab) => void;
} {
  const selection = useSelectionStore((state) => state.modules[scope] ?? DEFAULT_MODULE_SELECTION);
  const patch = useSelectionStore((state) => state.patchModule);
  return {
    ...selection,
    setSelectedModel: (selectedModel) => patch(scope, { selectedModel }),
    setTab: (tab) => patch(scope, { tab }),
  };
}
