import { describe, expect, it } from 'vitest';
import { reviewReasonKey, staleReasonKey } from './docs';

describe('motivos de desfase', () => {
  it('distingue los del código de los que puso una persona o agente', () => {
    expect(staleReasonKey('contract')).toBe('DOCS.REASON_CONTRACT');
    expect(staleReasonKey('code')).toBe('DOCS.REASON_CODE');
    expect(staleReasonKey('agent:invalidated')).toBe('DOCS.REASON_INVALIDATED');
    expect(staleReasonKey('version:restored')).toBe('DOCS.REASON_RESTORED');
    expect(reviewReasonKey('new_endpoint')).toBe('DOCS.REVIEW_NEW_ENDPOINT');
  });
});
