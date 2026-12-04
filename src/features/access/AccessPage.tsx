/** SMART — el panel del administrador, en pestañas: personas, conexiones MCP y bitácora de uso del MCP. */
import { useTranslation } from 'react-i18next';
import { useHub } from '@/features/shell/HubContext';
import { routeToHash } from '@/hooks/useHashRoute';
import { useRouteQuery } from '@/hooks/useRouteQuery';
import { McpActivityPanel } from './McpActivityPanel';
import { McpClientsPanel } from './McpClientsPanel';
import { PeoplePanel } from './PeoplePanel';

const TABS = ['people', 'connections', 'activity'] as const;
type AccessTab = (typeof TABS)[number];

function tabOf(requested: string | null): AccessTab {
  return TABS.find((value) => value === requested) ?? 'people';
}

export function AccessPage(): React.ReactElement {
  const { t } = useTranslation();
  const hub = useHub();
  const [query] = useRouteQuery();
  const tab = tabOf(query.get('tab'));

  return (
    <section className="hub-page">
      <div style={{ marginBottom: 'var(--cp-sp-4)' }}>
        <h1>{t('ACCESS.TITLE')}</h1>
        <div style={{ fontSize: 12, color: 'var(--cp-text-secondary)', marginTop: 3 }}>{t('ACCESS.INTRO')}</div>
      </div>

      <nav className="hub-section-nav" aria-label={t('ACCESS.TITLE')} style={{ marginBottom: 'var(--cp-sp-4)' }}>
        {TABS.map((value) => (
          <a
            key={value}
            href={`#${routeToHash({ screen: 'access', env: hub.environment, search: `tab=${value}` })}`}
            aria-current={tab === value ? 'page' : undefined}
          >
            {t(`UX.${value.toUpperCase()}`)}
          </a>
        ))}
      </nav>

      {/* Personas sigue montada: conserva su filtro y sus modales al cambiar de pestaña. */}
      <div className="hub-doc-panel" hidden={tab !== 'people'}>
        <PeoplePanel />
      </div>
      {tab === 'connections' ? (
        <div className="hub-doc-panel">
          <McpClientsPanel />
        </div>
      ) : null}
      {tab === 'activity' ? (
        <div className="hub-doc-panel">
          <McpActivityPanel />
        </div>
      ) : null}
    </section>
  );
}
