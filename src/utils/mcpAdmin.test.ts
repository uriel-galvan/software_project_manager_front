import { describe, expect, it } from 'vitest';
import {
  actorKindKey,
  appendActivity,
  credentialKey,
  isUntrustedActor,
  reasonKey,
  replaceClient,
} from './mcpAdmin';
import type { McpActivityEntry, McpClient } from '@/types/mcpAdmin';

function client(id: number, tokens: number): McpClient {
  return {
    id, client_id: `c${id}`, name: `App ${id}`, created_at: '2026-12-01T10:00:00Z',
    last_used_at: null, active_tokens: tokens, people: [],
  };
}

function entry(id: number): McpActivityEntry {
  return {
    id, actor: 'ana@x.mx', actor_kind: 'person', person_status: 'approved', credential: 'oauth', client: null,
    tool: 'buscar', access: 'read', service: 'billing', ref: '', outcome: 'ok', reason: '', ip: null,
    forwarded_for: '', user_agent: '', created_at: '2026-12-01T10:00:00Z',
  };
}

describe('claves de traducción', () => {
  it('traduce cada motivo de rechazo conocido y manda el resto a «otro»', () => {
    for (const reason of ['no_identity', 'bad_header', 'token_unknown', 'token_expired', 'person_revoked', 'auth_required']) {
      expect(reasonKey(reason)).toBe(`MCP_ADMIN.REASON.${reason}`);
    }
    expect(reasonKey('algo_nuevo')).toBe('MCP_ADMIN.REASON.other');
    expect(reasonKey('')).toBe('MCP_ADMIN.REASON.other');
  });

  it('actor y credencial desconocidos caen en un valor seguro', () => {
    expect(actorKindKey('writer')).toBe('MCP_ADMIN.ACTOR.writer');
    expect(actorKindKey('robot')).toBe('MCP_ADMIN.ACTOR.unknown');
    expect(credentialKey('oauth')).toBe('MCP_ADMIN.CREDENTIAL.oauth');
    expect(credentialKey('x')).toBe('MCP_ADMIN.CREDENTIAL.none');
  });

  it('marca como no confiables a los anónimos y a los de token desconocido', () => {
    expect(isUntrustedActor('anonymous')).toBe(true);
    expect(isUntrustedActor('unknown')).toBe(true);
    expect(isUntrustedActor('person')).toBe(false);
  });
});

describe('listas locales', () => {
  it('reemplaza solo el cliente revocado', () => {
    const next = replaceClient([client(1, 2), client(2, 1)], client(1, 0));
    expect(next.map((row) => row.active_tokens)).toEqual([0, 1]);
  });

  it('acumula la bitácora sin repetir filas', () => {
    const next = appendActivity([entry(1), entry(2)], { activity: [entry(2), entry(3)], next_offset: null });
    expect(next.map((row) => row.id)).toEqual([1, 2, 3]);
  });
});
