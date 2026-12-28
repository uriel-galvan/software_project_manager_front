/** SMART — las cifras de arriba de «Conexiones»: aplicaciones, personas, tokens vigentes y rechazos de la semana. */
import { useTranslation } from 'react-i18next';
import { fetchMcpActivity, fetchMcpClients } from '@/api/mcpAdmin.api';
import { useAsync } from '@/hooks/useAsync';
import type { McpClient } from '@/types/mcpAdmin';

const DENIED_PAGE = 200;

function summarize(clients: readonly McpClient[]): { apps: number; people: number; tokens: number } {
  const people = new Set<string>();
  let tokens = 0;
  for (const client of clients) {
    tokens += client.active_tokens;
    client.people.forEach((email) => people.add(email));
  }
  return { apps: clients.length, people: people.size, tokens };
}

export function McpStats(): React.ReactElement {
  const { t } = useTranslation();
  const clients = useAsync((signal) => fetchMcpClients(true, signal), []);
  const denied = useAsync((signal) => fetchMcpActivity({ outcome: 'denied', days: 7, limit: DENIED_PAGE }, signal), []);
  const totals = summarize(clients.data ?? []);
  const deniedCount = denied.data ? `${denied.data.activity.length}${denied.data.next_offset !== null ? '+' : ''}` : '–';
  const cards: readonly { key: string; value: string | number; hint: string }[] = [
    { key: 'APPS', value: clients.data ? totals.apps : '–', hint: 'UX.MCP_STAT_APPS' },
    { key: 'PEOPLE', value: clients.data ? totals.people : '–', hint: 'UX.MCP_STAT_PEOPLE' },
    { key: 'TOKENS', value: clients.data ? totals.tokens : '–', hint: 'UX.MCP_STAT_TOKENS' },
    { key: 'DENIED', value: deniedCount, hint: 'UX.MCP_STAT_DENIED' },
  ];
  return (
    <div className="hub-mcp-stats" role="list">
      {cards.map((card) => (
        <div key={card.key} className="cp-card hub-mcp-stat" role="listitem">
          <strong className="hub-mcp-stat-value">{card.value}</strong>
          <span className="hub-muted">{t(card.hint)}</span>
        </div>
      ))}
    </div>
  );
}
