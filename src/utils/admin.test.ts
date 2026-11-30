import { describe, expect, it } from 'vitest';
import { ApiError } from '@/api/client';
import { adminErrorMessage } from './admin';
import { canCreateService, canManageService, PERMISSION } from './permissions';

describe('catalog capabilities', () => {
  it('hides writes without a scope, including for an anonymous session in GitHub mode', () => {
    expect(canCreateService(null)).toBe(false);
    expect(canCreateService({ authenticated: false })).toBe(false);
    expect(canManageService({ authenticated: false }, 'billing')).toBe(false);
  });

  it('requires manage for this service and hub admin to create', () => {
    const session = {
      authenticated: true,
      services: {
        billing: [PERMISSION.SERVICE_MANAGE],
        helpdesk: [PERMISSION.SERVICE_READ, PERMISSION.SERVICE_DOCUMENT],
      },
    };
    expect(canManageService(session, 'billing')).toBe(true);
    expect(canManageService(session, 'helpdesk')).toBe(false);
    expect(canManageService(session, 'constructor')).toBe(false);
    expect(canCreateService(session)).toBe(false);
  });

  it('honors capabilities sent by an open hub without assuming that all anonymous users have them', () => {
    const session = {
      authenticated: false,
      permissions: [PERMISSION.HUB_ADMIN],
      services: { billing: [PERMISSION.SERVICE_MANAGE] },
    };
    expect(canCreateService(session)).toBe(true);
    expect(canManageService(session, 'billing')).toBe(true);
    expect(canManageService(session, 'other')).toBe(false);
  });
});

describe('catalog errors', () => {
  const translate = (key: string): string => key;

  it('preserves the hub explanation for a duplicate alias', () => {
    const message = 'internal ya está declarado en dev por billing.';
    expect(adminErrorMessage(new ApiError(message, 400, 'ERRORS.INVALID'), translate)).toBe(message);
  });

  it('uses the translated fallback when no explanation was provided or the error is unexpected', () => {
    expect(adminErrorMessage(new ApiError('', 400, 'ERRORS.INVALID'), translate)).toBe('ERRORS.INVALID');
    expect(adminErrorMessage(new ApiError('trace', 500, 'ERRORS.SERVER'), translate)).toBe('ERRORS.SERVER');
    expect(adminErrorMessage(new Error('unknown'), translate)).toBe('ERRORS.UNKNOWN');
  });
});
