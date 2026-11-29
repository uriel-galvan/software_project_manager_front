/**
 * El índice global de guías: UNA sola lectura de `GET guides/` (sin `service`) para toda la sesión.
 *
 * La consumen cuatro lugares (la insignia del menú, la pantalla «Guías», la columna de la lista de
 * servicios y la pestaña del encabezado del servicio); pedirla en cada uno daría cifras distintas
 * y peticiones repetidas. Se lee al montar y se vuelve a leer solo cuando una persona publica,
 * descarta, confirma o marca algo (`GuideActionsBar` llama a `reload`) o pulsa «Actualizar».
 * El listado del hub no depende del entorno, así que cambiar de entorno no lo recarga.
 */
import { createContext, useContext, useMemo } from 'react';
import { fetchAllGuides } from '@/api/guides.api';
import { useAsync } from '@/hooks/useAsync';
import { attentionCount, groupByService, type ServiceGuideCounts } from '@/utils/guidesIndex';
import type { ApiError } from '@/api/client';
import type { GuideSummary } from '@/types/api';

export interface GuidesIndexValue {
  guides: GuideSummary[];
  /** Cargando y todavía sin datos: durante un refresco se siguen mostrando los viejos. */
  isLoading: boolean;
  error: ApiError | null;
  /** Guías con un borrador por publicar o pendientes de vigencia (cada una cuenta una vez). */
  attention: number;
  byService: Map<string, ServiceGuideCounts>;
  reload: () => void;
}

const GuidesIndexContext = createContext<GuidesIndexValue | null>(null);

export function useGuidesIndex(): GuidesIndexValue {
  const value = useContext(GuidesIndexContext);
  if (!value) throw new Error('useGuidesIndex fuera de GuidesIndexProvider');
  return value;
}

export function GuidesIndexProvider({
  children,
}: {
  children: React.ReactNode;
}): React.ReactElement {
  const state = useAsync<GuideSummary[]>((signal) => fetchAllGuides(signal), []);

  const value = useMemo<GuidesIndexValue>(() => {
    const guides = state.data ?? [];
    return {
      guides,
      isLoading: state.isLoading && state.data === null,
      error: state.error,
      attention: attentionCount(guides),
      byService: groupByService(guides),
      reload: state.reload,
    };
  }, [state.data, state.isLoading, state.error, state.reload]);

  return <GuidesIndexContext.Provider value={value}>{children}</GuidesIndexContext.Provider>;
}
