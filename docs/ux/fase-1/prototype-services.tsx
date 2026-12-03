import { useTranslation } from 'react-i18next';
import { href, services, selectedService, type ScreenProps } from './prototype-model';
import { Heading, Panel, RouteLink, SectionNav } from './prototype-ui';

export function Catalog({ route, onFilter }: ScreenProps): React.ReactElement {
  const { t } = useTranslation();
  const visible = services.filter(service => `${service.name} ${service.slug}`.toLowerCase().includes(route.q.toLowerCase()) && (!route.team || service.team === route.team)).sort((a, b) => route.sort === 'endpoints' ? b.endpoints - a.endpoints : a.name.localeCompare(b.name));
  return <><Heading title={t('UI.catalog')} intro="servicesIntro" /><div className="filters">
    <label>{t('UI.searchService')}<input type="search" value={route.q} onChange={event => onFilter('q', event.target.value)} placeholder={t('UI.servicePlaceholder')} /></label>
    <label><span>{t('UI.team')}</span><select aria-label={t('UI.team')} value={route.team} onChange={event => onFilter('team', event.target.value)}><option value="">{t('UI.allTeams')}</option>{['support', 'platform', 'applications'].map(team => <option value={team} key={team}>{t(`UI.${team}`)}</option>)}</select></label>
  </div><div className="results"><span role="status">{t('UI.count', { visible: visible.length, total: services.length })}</span>{(route.q || route.team) && <a href={href('services')}>{t('UI.clear')}</a>}</div>
  <div className="card table-scroll"><table><caption className="sr-only">{t('UI.catalog')}</caption><thead><tr><th scope="col">{t('UI.service')}</th><th scope="col" className="desktop-only">{t('UI.team')}</th><th scope="col" className="numeric desktop-only" aria-sort={route.sort === 'endpoints' ? 'descending' : 'none'}><button onClick={() => onFilter('sort', route.sort === 'endpoints' ? 'name' : 'endpoints')}>{t('UI.endpoints')}{route.sort === 'endpoints' ? ' ↓' : ''}</button></th><th scope="col" className="center">{t('UI.quality')}</th></tr></thead><tbody>{visible.map(service => <tr key={service.slug}><td><a href={href('service', { service: service.slug, q: route.q, team: route.team, sort: route.sort })}>{service.name}</a><span className="identifier">{service.slug}</span><span className="mobile-only">{t(`UI.${service.team}`)} · {service.endpoints}</span></td><td className="desktop-only">{t(`UI.${service.team}`)}</td><td className="numeric desktop-only">{service.endpoints}</td><td className="center"><span className={`badge ${service.hasRecentReport ? 'success' : 'warning'}`}>{t(`UI.${service.hasRecentReport ? 'available' : 'stale'}`)}</span></td></tr>)}</tbody></table>{visible.length === 0 && <div className="empty"><p>{t('UI.emptyTitle')}</p><RouteLink view="services" label="clear" /></div>}</div>
  <details className="card"><summary>{t('UI.pending')}</summary><RouteLink view="service" label="registered" /></details></>;
}
export function ServiceScreen({ route, capabilities }: ScreenProps): React.ReactElement {
  const { t } = useTranslation();
  const service = selectedService(route);
  const tab = route.tab || 'overview';
  return <><nav className="breadcrumbs" aria-label={t('UI.location')}><RouteLink view="services" label="services" extras={{ q: route.q, team: route.team, sort: route.sort }} /><span>/ {service.name}</span></nav><Heading title={service.name} intro="serviceIntro" action={capabilities.canManage && <RouteLink view="admin" label="manageService" />} />
    <SectionNav view="service" active={tab} entries={[[ 'overview', 'overview' ], ['endpoints', 'endpoints'], ['dependencies', 'dependencies']]} />
    {tab === 'endpoints' ? <EndpointTable /> : tab === 'dependencies' ? <Panel title="dependencies"><p>{t('UI.graphHint')}</p><RouteLink view="endpoint" label="reviewConsumers" extras={{ tab: 'consumers' }} /></Panel> : <div className="split"><div className="stack"><Panel title="panorama"><div className="metrics"><div><span>{t('UI.endpointCount')}</span><strong>{service.endpoints}</strong></div><div><span>{t('UI.consumersCount')}</span><strong>2</strong></div><div><span>{t('UI.lastReport')}</span><strong>{t('UI.fiveMinutes')}</strong></div></div></Panel><Panel title="startTask"><div className="actions"><RouteLink view="service" label="explore" extras={{ tab: 'endpoints' }} primary /><RouteLink view="technical" label="modules" extras={{ tab: 'modules' }} /><RouteLink view="manuals" label="serviceManuals" /></div></Panel></div><Panel title="technicalContext"><p>{t(`UI.${service.team}`)}</p><code>{service.slug}</code><p>{t('UI.freshness')}</p></Panel></div>}
  </>;
}
export function EndpointTable(): React.ReactElement {
  const { t } = useTranslation();
  return <div className="card table-scroll"><table><thead><tr><th scope="col">{t('UI.operation')}</th><th scope="col" className="desktop-only">{t('UI.description')}</th><th scope="col" className="center">{t('UI.documentation')}</th></tr></thead><tbody><tr><td><span className="method">GET</span> <a href={href('endpoint')}>/api/tickets/</a></td><td className="desktop-only">{t('UI.ticketsSummary')}</td><td className="center">{t('UI.documented')}</td></tr></tbody></table></div>;
}
export function EndpointScreen({ route }: ScreenProps): React.ReactElement {
  const { t } = useTranslation();
  const tab = route.tab || 'doc';
  return <><nav className="breadcrumbs" aria-label={t('UI.location')}><RouteLink view="technical" label="technical" /><RouteLink view="service" label="service" extras={{ tab: 'endpoints' }} /><span>/api/tickets/</span></nav><Heading title="GET /api/tickets/" intro="ticketsSummary" /><SectionNav view="endpoint" active={tab} entries={[[ 'doc', 'documentation' ], ['contract', 'contract'], ['consumers', 'consumers']]} />
    {tab === 'contract' ? <Panel title="response"><pre>{JSON.stringify({ results: [{ id: 42 }] }, null, 2)}</pre><p>{t('UI.example')}</p></Panel> : tab === 'consumers' ? <><div className="notice warning"><strong>{t('UI.partial')}</strong><p>{t('UI.partialHint')}</p></div><Panel title="whoUses"><p>{t('UI.period')}</p><ul className="list"><li><strong>Registry Hub</strong><p>{t('UI.observedCalls')}</p></li><li><strong>Apps</strong><p>{t('UI.unknownTraffic')}</p></li></ul><details><summary>{t('UI.graph')}</summary><p>{t('UI.graphHint')}</p></details></Panel></> : <div className="split"><Panel title="beforeIntegrating"><span className="badge success">{t('UI.docAvailable')}</span><p>{t('UI.ticketsPurpose')}</p><p>{t('UI.integrationHint')}</p><RouteLink view="endpoint" label="reviewConsumers" extras={{ tab: 'consumers' }} primary /></Panel><Panel title="technicalContext"><p>{selectedService(route).name}</p><RouteLink view="module" label="moduleTitle" /><p>{t('UI.technicalRelations')}</p></Panel></div>}
  </>;
}
