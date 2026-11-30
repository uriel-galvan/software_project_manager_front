import type { ChecklistItem, GuideDetail, VigenciaCause } from '@/types/guides';
import { isConfirmReasonValid, MIN_CONFIRM_REASON } from './docs';

export type GuideAction = 'publish' | 'discard' | 'obsolete' | 'confirm' | 'pending' | 'upload' | 'pdf';
export const GUIDE_COMMENT_MAX = 2000;
export const GUIDE_ALT_MAX = 300;
export const GUIDE_CAPTURE_MAX = 2 * 1024 * 1024;
export const GUIDE_CAPTURE_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

type ActionState = Pick<GuideDetail, 'status' | 'draft_revision' | 'published_revision' | 'vigencia' | 'draft_review'>;

export function guideActionBlocks(guide: ActionState, canDocument: boolean, isLoading = false) {
  if (!canDocument || isLoading) {
    const reason = canDocument ? 'LOADING' : 'PERMISSION';
    return { publish: reason, discard: reason, obsolete: reason, confirm: reason, pending: reason,
      upload: reason, pdf: reason } as const;
  }
  const active = guide.status !== 'obsolete';
  const draft = guide.draft_revision !== null;
  const published = guide.published_revision !== null;
  const review = guide.draft_review;
  return {
    publish: !active ? 'OBSOLETE' : !draft ? 'NO_DRAFT'
      : !review ? 'NO_REVIEW'
      : review.problems.length || review.missing_assets.length ? 'DRAFT_PROBLEMS' : null,
    discard: draft ? null : 'NO_DRAFT',
    obsolete: active ? null : 'OBSOLETE',
    confirm: !active ? 'OBSOLETE' : !published ? 'NO_PUBLISHED'
      : guide.vigencia.state !== 'pending_review' ? 'NOT_PENDING'
      : guide.vigencia.causes.includes('endpoint_retired') ? 'ENDPOINT_RETIRED' : null,
    pending: !active ? 'OBSOLETE' : published ? null : 'NO_PUBLISHED',
    upload: !active ? 'OBSOLETE' : review?.missing_assets.length ? null : 'NO_MISSING_CAPTURES',
    pdf: !active ? 'OBSOLETE' : published ? null : 'NO_PUBLISHED',
  } as const;
}

export function guideReasonMinimum(action: 'obsolete' | 'confirm' | 'pending'): number {
  return action === 'confirm' ? 20 : MIN_CONFIRM_REASON;
}

export function isGuideReasonValid(reason: string, minimum: number): boolean {
  return isConfirmReasonValid(reason, minimum) && Array.from(reason.trim()).length <= GUIDE_COMMENT_MAX;
}

export function guideCaptureError(file: Pick<File, 'type' | 'size'>): 'EMPTY' | 'TYPE' | 'SIZE' | null {
  if (file.size === 0) return 'EMPTY';
  if (file.size > GUIDE_CAPTURE_MAX) return 'SIZE';
  if (!GUIDE_CAPTURE_TYPES.includes(file.type)) return 'TYPE';
  return null;
}

export function isGuideChecklistComplete(items: readonly ChecklistItem[], checked: ReadonlySet<string>): boolean {
  return items.length > 0 && items.every(({ key }) => checked.has(key));
}

export function reviewedGuideChanges(causes: readonly VigenciaCause[]) {
  return {
    endpoints: causes.flatMap((cause) => cause.kind === 'endpoint_changed'
      ? [{ id: cause.endpoint.id, hash: cause.contract_hash_now }] : []),
    archivos: causes.flatMap((cause) => cause.kind === 'front_changed' ? cause.files : []),
  };
}
