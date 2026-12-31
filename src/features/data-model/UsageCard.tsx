/** DUMB — «Quién lo usa»: los endpoints vigentes que alcanzan el modelo, con filtro por acceso y búsqueda por ruta. */
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MethodBadge } from '@/components/common/MethodBadge';
import type { EndpointAccess, ModelEndpoint } from '@/types/datamodel';

type Tab = 'all' | EndpointAccess;

interface UsageGroup {
  prefix: string;
  rows: Array<{ endpoint: ModelEndpoint; rest: string }>;
}

/** Agrupa por la raíz de la ruta (`/services/apis/<servicio>`, o el primer tramo) y deja lo demás como resto. */
export function groupEndpoints(endpoints: readonly ModelEndpoint[]): UsageGroup[] {
  const groups = new Map<string, UsageGroup>();
  for (const endpoint of endpoints) {
    const parts = endpoint.path.split('/');
    const depth = endpoint.path.startsWith('/services/apis/') ? 4 : 2;
    const prefix = parts.slice(0, depth).join('/');
    const group = groups.get(prefix) ?? { prefix, rows: [] };
    group.rows.push({ endpoint, rest: endpoint.path.slice(prefix.length) || '/' });
    groups.set(prefix, group);
  }
  return [...groups.values()];
}

export function UsageCard({ endpoints }: { endpoints: readonly ModelEndpoint[] }): React.ReactElement {
  const { t } = useTranslation();
  const [tab, setTab] = useState<Tab>('all');
  const [query, setQuery] = useState('');
  const count = (access: Tab): number => (access === 'all' ? endpoints.length : endpoints.filter((e) => e.access === access).length);
  const shown = useMemo(() => endpoints.filter((endpoint) => (tab === 'all' || endpoint.access === tab)
    && endpoint.path.toLowerCase().includes(query.trim().toLowerCase())), [endpoints, tab, query]);
  const environments = [...new Set(endpoints.map((endpoint) => endpoint.environment))].join(', ');
  const tabs: Array<[Tab, string]> = [['all', t('DATAMODEL.USAGE_ALL')], ['write', t('DATAMODEL.ACCESS.write')], ['read', t('DATAMODEL.ACCESS.read')]];
  return (
    <section className="dm-wb-card" aria-label={t('DATAMODEL.USAGE_TITLE', { count: endpoints.length, env: environments })}>
      <h3>{t('DATAMODEL.USAGE_TITLE', { count: endpoints.length, env: environments || '—' })}</h3>
      {endpoints.length === 0 ? <p className="dm-muted">{t('DATAMODEL.NO_ENDPOINTS')}</p> : (
        <>
          <div className="dm-tabs" role="group" aria-label={t('DATAMODEL.ENDPOINT_ACCESS')}>
            {tabs.map(([key, label]) => (
              <button key={key} type="button" className="dm-tab" aria-pressed={tab === key} onClick={() => setTab(key)}>
                {label} {count(key)}
              </button>
            ))}
          </div>
          <input type="search" className="cp-input dm-usage-search" value={query} placeholder={t('DATAMODEL.USAGE_SEARCH')}
            aria-label={t('DATAMODEL.USAGE_SEARCH')} onChange={(event) => setQuery(event.target.value)} />
          {groupEndpoints(shown).map((group) => (
            <div key={group.prefix} className="dm-usage-group">
              <p className="cp-code dm-usage-prefix">{group.prefix} <span className="dm-muted">· {group.rows.length}</span></p>
              <ul>
                {group.rows.map(({ endpoint, rest }) => (
                  <li key={`${endpoint.method}.${endpoint.path}.${endpoint.environment}`}>
                    <MethodBadge method={endpoint.method} />
                    <span className="cp-code dm-usage-path">{rest}</span>
                    <span className={`dm-usage-access dm-usage-access--${endpoint.access}`}>{t(`DATAMODEL.ACCESS.${endpoint.access}`)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <p className="dm-muted">{t('DATAMODEL.ACCESS_HEURISTIC')}</p>
        </>
      )}
    </section>
  );
}
