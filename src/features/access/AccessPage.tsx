/** SMART — el panel del administrador: «Personas y accesos» y «Conexiones MCP» comparten ruta y se distinguen por su pestaña. */
import { useTranslation } from 'react-i18next';
import { useRouteQuery } from '@/hooks/useRouteQuery';
import { MCP_TABS, McpPage, type McpTab } from './McpPage';
import { PeoplePanel } from './PeoplePanel';

function mcpTabOf(requested: string | null): McpTab | null {
  return MCP_TABS.find((value) => value === requested) ?? null;
}

export function AccessPage(): React.ReactElement {
  const { t } = useTranslation();
  const [query] = useRouteQuery();
  const mcpTab = mcpTabOf(query.get('tab'));
  if (mcpTab) return <McpPage tab={mcpTab} />;

  return (
    <section className="hub-page">
      <div className="hub-page-heading">
        <h1>{t('NAV.ACCESS')}</h1>
        <p className="hub-muted">{t('UX.PPL_INTRO')}</p>
      </div>
      <PeoplePanel />
    </section>
  );
}
