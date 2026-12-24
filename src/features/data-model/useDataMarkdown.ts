/** El markdown del hub (`formato=md`): de él salen el diagrama, el texto preformateado y el archivo a descargar. */
import { useMemo } from 'react';
import { fetchDataMarkdown } from '@/api/datamodel.api';
import { useAsync } from '@/hooks/useAsync';
import type { ApiError } from '@/api/client';
import type { DataView } from '@/types/datamodel';
import { extractMermaid, withoutMermaid } from '@/utils/datamodelDiagram';

export interface DataMarkdown {
  /** El documento completo tal como lo devolvió el hub (lo que se descarga). */
  markdown: string | null;
  /** El texto del diagrama, para que solo Mermaid lo interprete. */
  diagram: string | null;
  /** El markdown sin el diagrama, para mostrarlo como texto preformateado. */
  text: string;
  isLoading: boolean;
  error: ApiError | null;
  reload: () => void;
}

export function useDataMarkdown(
  slug: string,
  view: DataView,
  moduleKey: string | undefined,
  environment: string,
): DataMarkdown {
  const request = useAsync(
    (signal) => fetchDataMarkdown(slug, view, moduleKey, { environment }, signal),
    [slug, view, moduleKey, environment],
  );
  const markdown = request.data;
  const derived = useMemo(
    () => (markdown === null ? { diagram: null, text: '' } : { diagram: extractMermaid(markdown), text: withoutMermaid(markdown) }),
    [markdown],
  );
  return { markdown, ...derived, isLoading: request.isLoading, error: request.error, reload: request.reload };
}
