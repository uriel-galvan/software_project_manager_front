/** Lógica pura de las conexiones MCP y la bitácora: claves de traducción y actualización local de listas. */
import type {
  McpActivityEntry,
  McpActivityPage,
  McpClient,
  McpCredential,
  McpActorKind,
} from '@/types/mcpAdmin';

/** Ventanas de la bitácora, en días. */
export const ACTIVITY_WINDOWS: readonly number[] = [7, 30, 90];
export const DEFAULT_ACTIVITY_DAYS = 30;
export const ACTIVITY_PAGE_SIZE = 50;

const REASONS: ReadonlySet<string> = new Set([
  'no_identity',
  'bad_header',
  'token_unknown',
  'token_expired',
  'person_revoked',
  'auth_required',
]);

const ACTOR_KINDS: ReadonlySet<string> = new Set(['person', 'writer', 'anonymous', 'unknown']);
const CREDENTIALS: ReadonlySet<string> = new Set(['oauth', 'personal', 'writer', 'none']);

/** Clave i18n del motivo de un rechazo; lo que el hub agregue después cae en «otro motivo». */
export function reasonKey(reason: string): string {
  return REASONS.has(reason) ? `MCP_ADMIN.REASON.${reason}` : 'MCP_ADMIN.REASON.other';
}

/** Clave i18n del tipo de actor (`actor_kind` llega como texto en «quién lo usa»). */
export function actorKindKey(kind: McpActorKind | string): string {
  return `MCP_ADMIN.ACTOR.${ACTOR_KINDS.has(kind) ? kind : 'unknown'}`;
}

export function credentialKey(credential: McpCredential | string): string {
  return `MCP_ADMIN.CREDENTIAL.${CREDENTIALS.has(credential) ? credential : 'none'}`;
}

/** Quien no es una persona o escritora conocida: sin identidad o con un token que el hub no reconoce. */
export function isUntrustedActor(kind: string): boolean {
  return kind === 'anonymous' || kind === 'unknown';
}

/** Reemplaza un cliente por su versión nueva (la que devolvió revocar), en su lugar. */
export function replaceClient(clients: readonly McpClient[], updated: McpClient): McpClient[] {
  return clients.map((client) => (client.id === updated.id ? updated : client));
}

/** Suma otra página de la bitácora sin repetir filas. */
export function appendActivity(
  current: readonly McpActivityEntry[],
  page: McpActivityPage,
): McpActivityEntry[] {
  const known = new Set(current.map((entry) => entry.id));
  return [...current, ...page.activity.filter((entry) => !known.has(entry.id))];
}
