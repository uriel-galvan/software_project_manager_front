import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchGuide, fetchGuides, fetchRevision } from '@/api/guides.api';
import type { GuideSummary } from '@/types/guides';
import { readGuide, readRevision } from './guideReading';

vi.mock('@/api/guides.api', () => ({
  fetchGuides: vi.fn(),
  fetchGuide: vi.fn(),
  fetchRevision: vi.fn(),
}));

const guide: GuideSummary = {
  id: 12,
  service: 'helpdesk',
  slug: 'crear-ticket',
  title: 'Crear ticket',
  status: 'draft',
  metadata: {},
  published_revision: null,
  draft_revision: 2,
  draft_valid: true,
  template: null,
  updated_at: '',
  vigencia: { state: 'draft', causes: [], validated: null },
};

beforeEach(() => vi.resetAllMocks());

describe('guide deep links', () => {
  it('looks up the exact scoped slug before requesting the revision by ID', async () => {
    const { signal } = new AbortController();
    vi.mocked(fetchGuides).mockResolvedValue([guide]);
    await readRevision('helpdesk', 'crear-ticket', 2, signal);
    expect(fetchGuides).toHaveBeenCalledWith({ service: 'helpdesk', slug: 'crear-ticket', limit: 1 }, signal);
    expect(fetchRevision).toHaveBeenCalledWith(12, 2, signal);
  });

  it('reports a missing guide without requesting detail from another service', async () => {
    const { signal } = new AbortController();
    vi.mocked(fetchGuides).mockResolvedValue([{ ...guide, service: 'other' }]);
    await expect(readGuide('helpdesk', 'crear-ticket', signal)).rejects.toMatchObject({ status: 404 });
    expect(fetchGuide).not.toHaveBeenCalled();
  });
});
