/** SMART — Conexiones MCP: quién usa el hub desde un asistente, los escritores que documentan solos y su actividad. */
import { useTranslation } from 'react-i18next';
import { WritersCard } from '@/features/docs/WritersCard';
import { routeToHash } from '@/hooks/useHashRoute';
import { McpActivityPanel } from './McpActivityPanel';
import { McpClientsPanel } from './McpClientsPanel';
import { McpStats } from './McpStats';
import { useEnvironment, useNotify, useServices } from '@/stores/hubSelectors';

export const MCP_TABS = ['connections', 'writers', 'activity'] as const;
export type McpTab = (typeof MCP_TABS)[number];

interface McpPageProps {
  tab: McpTab;
}

export function McpPage({ tab }: McpPageProps): React.ReactElement {
  const { t } = useTranslation();
  const environment = useEnvironment();
  const hubNotify = useNotify();
  const hubServices = useServices();
  // El comando de conexión de un cliente MCP apunta al hub: en desarrollo es el mismo origen.
  const hubUrl = (import.meta.env.VITE_API_BASE_URL as string | undefined) || window.location.origin;
  return (
    <section className="hub-page">
      <div className="hub-page-heading">
        <h1>{t('UX.CONNECTIONS')}</h1>
        <p className="hub-muted">{t('UX.MCP_INTRO')}</p>
      </div>
      <nav className="hub-section-nav" aria-label={t('UX.CONNECTIONS')}>
        {MCP_TABS.map((value) => (
          <a key={value} href={`#${routeToHash({ screen: 'access', env: environment, search: `tab=${value}` })}`} aria-current={tab === value ? 'page' : undefined}>
            {t(`UX.MCP_TAB_${value.toUpperCase()}`)}
          </a>
        ))}
      </nav>
      {tab === 'connections' ? <McpStats /> : null}
      <div className="hub-doc-panel">
        {tab === 'connections' ? <McpClientsPanel /> : null}
        {tab === 'writers' ? <WritersCard services={hubServices} hubUrl={hubUrl} notify={hubNotify} /> : null}
        {tab === 'activity' ? <McpActivityPanel /> : null}
      </div>
    </section>
  );
}
