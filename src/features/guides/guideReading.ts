import { ApiError } from '@/api/client';
import { fetchGuide, fetchGuides, fetchRevision } from '@/api/guides.api';
import { routeToHash } from '@/hooks/useHashRoute';
import type { Environment } from '@/types/api';
import type { GuideDetail, GuideSummary, RevisionDetail } from '@/types/guides';

async function findGuide(service: string, slug: string, signal: AbortSignal): Promise<GuideSummary> {
  const [guide] = await fetchGuides({ service, slug, limit: 1 }, signal);
  if (!guide || guide.service !== service || guide.slug !== slug) {
    throw new ApiError('guide not found', 404, 'ERRORS.NOT_FOUND');
  }
  return guide;
}

export async function readGuide(service: string, slug: string, signal: AbortSignal): Promise<GuideDetail> {
  const guide = await findGuide(service, slug, signal);
  return fetchGuide(guide.id, signal);
}

export async function readRevision(
  service: string, slug: string, number: number, signal: AbortSignal,
): Promise<RevisionDetail> {
  const guide = await findGuide(service, slug, signal);
  return fetchRevision(guide.id, number, signal);
}

export function guideHref(env: Environment, slug: string, guideSlug: string, revision?: number): string {
  return '#' + routeToHash({
    env, slug, guideSlug, revision,
    screen: revision === undefined ? 'guide' : 'guideRevision',
  });
}
