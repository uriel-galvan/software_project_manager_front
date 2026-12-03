import { describe, expect, it } from 'vitest';
import type { Me } from '@/types/api';
import type { HubPerson, PersonStatus } from '@/types/access';
import { filterPeople, isAwaitingAccess, pendingCount } from './access';

const person = (status: PersonStatus): HubPerson => ({
  kcu_index: 1,
  email: `${status}@example.com`,
  name: '',
  status,
  is_admin: false,
  is_env_admin: false,
  has_token: false,
  kcu_token_created_at: null,
  kcu_decided_by: '',
  kcu_decided_at: null,
  kcu_last_login_at: null,
  kcu_created_at: '2026-12-01T00:00:00Z',
  levels: {},
});

describe('panel de accesos', () => {
  const people = [person('pending'), person('approved'), person('revoked'), person('pending')];

  it('filtra por estado y cuenta las pendientes', () => {
    expect(filterPeople(people, 'all')).toHaveLength(4);
    expect(filterPeople(people, 'approved')).toHaveLength(1);
    expect(pendingCount(people)).toBe(2);
  });
});

describe('quien espera acceso', () => {
  it('pendiente o revocada entran pero no tienen acceso; aprobada y anónima no cuentan', () => {
    expect(isAwaitingAccess({ authenticated: true, status: 'pending' } as Me)).toBe(true);
    expect(isAwaitingAccess({ authenticated: true, status: 'revoked' } as Me)).toBe(true);
    expect(isAwaitingAccess({ authenticated: true, status: 'approved' } as Me)).toBe(false);
    expect(isAwaitingAccess({ authenticated: false } as Me)).toBe(false);
    expect(isAwaitingAccess(null)).toBe(false);
  });
});
