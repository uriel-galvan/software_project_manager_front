import { describe, expect, it } from 'vitest';
import type { ServiceSummary } from '@/types/api';
import type { HealthStatus, ServiceRow } from '@/types/ui';
import { attentionItems, namesPreview } from './attention';

function row(slug: string, status: HealthStatus, team = 'Plataforma'): ServiceRow {
  return { slug, name: slug.toUpperCase(), description: '', team, repoUrl: '', endpointCount: 1, consumerCount: 0, dependencyCount: 0, callsInbound: 0, health: { status, raw: null } };
}
function service(slug: string): ServiceSummary {
  return { reg_index: 1, reg_slug: slug, reg_name: slug, reg_description: '', reg_owner_team: '', reg_repo_url: '', reg_locked_fields: [], endpoint_count: 0, reg_created_at: '', reg_updated_at: '' };
}

describe('Requiere atención', () => {
  it('no ofrece nada cuando todo está en orden', () => {
    expect(attentionItems([row('crm', 'ok')], [], [service('crm')])).toEqual([]);
  });
  it('junta servicios que no envían datos, hosts sin registrar, servicios sin equipo y registrados sin datos', () => {
    const items = attentionItems(
      [row('crm', 'no_reporting', ''), row('erp', 'ok', '  '), row('hr', 'ok')],
      [{ host: 'legacy.example.com', calls: 4 }],
      [service('crm'), service('erp'), service('hr'), service('stripe')],
    );
    expect(items.map((item) => [item.kind, item.count])).toEqual([['noReporting', 1], ['hosts', 1], ['noTeam', 2], ['noData', 1]]);
    expect(items[0]).toMatchObject({ tone: 'error', slugs: ['crm'], names: ['CRM'] });
    expect(items[1].slugs).toEqual([]);
    expect(items[3]).toMatchObject({ tone: 'info', slugs: ['stripe'] });
  });
  it('recorta la lista de nombres y cuenta los que quedan fuera', () => {
    expect(namesPreview(['a', 'b'])).toEqual({ shown: ['a', 'b'], more: 0 });
    expect(namesPreview(['a', 'b', 'c', 'd', 'e'])).toEqual({ shown: ['a', 'b', 'c'], more: 2 });
  });
});
