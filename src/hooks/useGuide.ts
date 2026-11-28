/**
 * Las guías se piden por `id` pero la URL lleva el `slug` (es la `preview_url` del MCP):
 * se resuelve con `GET guides/?service=<slug>` y se busca por slug.
 */
import { ApiError } from '@/api/client';
import { fetchGuide, fetchGuides, fetchRevision } from '@/api/guides.api';
import { useAsync, type AsyncState } from '@/hooks/useAsync';
import { findGuideBySlug } from '@/utils/guides';
import type { GuideDetail, GuideRevisionDetail } from '@/types/api';

/** Clave i18n del error cuando el servicio existe pero no tiene una guía con ese slug. */
export const GUIDE_NOT_FOUND = 'GUIDES.NOT_FOUND';

async function resolveId(service: string, guideSlug: string, signal: AbortSignal): Promise<number> {
  const guides = await fetchGuides(service, undefined, signal);
  const found = findGuideBySlug(guides, guideSlug);
  if (!found) throw new ApiError(`guide ${guideSlug} not found`, 404, GUIDE_NOT_FOUND);
  return found.id;
}

export function useGuide(service: string, guideSlug: string): AsyncState<GuideDetail> {
  return useAsync<GuideDetail>(
    async (signal) => fetchGuide(await resolveId(service, guideSlug, signal), signal),
    [service, guideSlug],
  );
}

export interface GuideRevisionBundle {
  guide: GuideDetail;
  revision: GuideRevisionDetail;
}

export function useGuideRevision(
  service: string,
  guideSlug: string,
  revision: number,
): AsyncState<GuideRevisionBundle> {
  return useAsync<GuideRevisionBundle>(
    async (signal) => {
      const id = await resolveId(service, guideSlug, signal);
      const [guide, detail] = await Promise.all([
        fetchGuide(id, signal),
        fetchRevision(id, revision, signal),
      ]);
      return { guide, revision: detail };
    },
    [service, guideSlug, revision],
  );
}
