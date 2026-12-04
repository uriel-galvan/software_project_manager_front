/** Conexiones MCP y bitácora de uso (`/services/apis/access/mcp-clients/` y `mcp-activity/`). Solo administradoras. */

/** Un cliente OAuth del MCP. El nombre lo declara la aplicación: no se verifica. */
export interface McpClient {
  id: number;
  client_id: string;
  name: string;
  created_at: string;
  last_used_at: string | null;
  active_tokens: number;
  /** Correos de las personas que lo tienen conectado. */
  people: string[];
}

export interface McpRevokeResult {
  revoked: number;
  client: McpClient;
}

export type McpActorKind = 'person' | 'writer' | 'anonymous' | 'unknown';
export type McpPersonStatus = 'pending' | 'approved' | 'revoked';
export type McpCredential = 'oauth' | 'personal' | 'writer' | 'none';
export type McpAccess = 'read' | 'write';
export type McpOutcome = 'ok' | 'error' | 'denied';

export interface McpActivityEntry {
  id: number;
  actor: string;
  actor_kind: McpActorKind;
  person_status: McpPersonStatus | null;
  credential: McpCredential;
  client: string | null;
  tool: string;
  access: McpAccess;
  service: string;
  ref: string;
  outcome: McpOutcome;
  /** Motivo del rechazo (`no_identity`, `token_unknown`…); vacío si no hubo. */
  reason: string;
  ip: string | null;
  forwarded_for: string;
  user_agent: string;
  created_at: string;
}

export interface McpActivityFilters {
  person?: string;
  tool?: string;
  service?: string;
  outcome?: McpOutcome;
  access?: McpAccess;
  actor_kind?: McpActorKind;
  unlisted?: boolean;
  days?: number;
}

export interface McpActivityQuery extends McpActivityFilters {
  limit?: number;
  offset?: number;
}

export interface McpActivityPage {
  activity: McpActivityEntry[];
  next_offset: number | null;
}

/** Una fila de «Quién lo usa»: un actor con lo que hizo en la ventana. */
export interface McpWho {
  person_id: number | null;
  actor: string;
  actor_kind: string;
  person_status: string | null;
  ip: string | null;
  /** `false` = no está en la lista de personas ni de escritores. */
  listed: boolean;
  calls: number;
  writes: number;
  denied: number;
  last_at: string;
  tools: string[];
  user_agents: string[];
}
