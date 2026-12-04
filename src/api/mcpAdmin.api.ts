/** Conexiones MCP y bitácora de uso (administradoras). Una función por ruta; sin lógica de pantalla. */
import { apiGet, apiSend } from './client';
import type {
  McpActivityPage,
  McpActivityQuery,
  McpClient,
  McpRevokeResult,
  McpWho,
} from '@/types/mcpAdmin';

export function fetchMcpClients(activeOnly: boolean, signal?: AbortSignal): Promise<McpClient[]> {
  return apiGet<{ clients: McpClient[] }>('/access/mcp-clients/', { active: activeOnly }, signal).then(
    (payload) => payload.clients,
  );
}

export function revokeMcpClient(id: number): Promise<McpRevokeResult> {
  return apiSend<McpRevokeResult>('POST', `/access/mcp-clients/${id}/revoke/`);
}

export function fetchMcpActivity(query: McpActivityQuery, signal?: AbortSignal): Promise<McpActivityPage> {
  return apiGet<McpActivityPage>('/access/mcp-activity/', { ...query }, signal);
}

export function fetchMcpWho(days: number, unlisted: boolean, signal?: AbortSignal): Promise<McpWho[]> {
  return apiGet<{ who: McpWho[] }>('/access/mcp-activity/people/', { days, unlisted }, signal).then(
    (payload) => payload.who,
  );
}
