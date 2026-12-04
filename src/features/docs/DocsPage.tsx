/** SMART — entrega de documentación (zip) y administración de los escritores del MCP. */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchMe } from '@/api/docs.api';
import { useHub } from '@/features/shell/HubContext';
import { useRouteQuery } from '@/hooks/useRouteQuery';
import { routeToHash } from '@/hooks/useHashRoute';
import { useAsync } from '@/hooks/useAsync';
import { documentableServices, manageableServices } from '@/utils/docs';
import { useLogout } from '@/features/access/useLogout';
import { FindingsPanel } from '@/features/findings/FindingsPanel';
import { ConnectCard } from './ConnectCard';
import { PersonalTokenCard } from './PersonalTokenCard';
import { SessionStrip } from './SessionStrip';
import { StatusCard } from './StatusCard';
import { UploadCard } from './UploadCard';
import { UploadsTable } from './UploadsTable';
import { WritersCard } from './WritersCard';
import type { Me } from '@/types/api';

const TABS = ['upload', 'coverage', 'history', 'findings', 'mcp', 'writers'] as const;

export function DocsPage(): React.ReactElement {
  const { t } = useTranslation();
  const hub = useHub();
  const [query] = useRouteQuery();
  const requestedTab = query.get('tab') || 'upload';
  const tab = (TABS as readonly string[]).includes(requestedTab) ? requestedTab : 'upload';
  // `me` también entrega la cookie CSRF que las escrituras necesitan.
  const me = useAsync<Me>((signal) => fetchMe(signal), []);
  const [refreshKey, setRefreshKey] = useState<number>(0);

  const slugs = hub.services.map((service) => service.reg_slug);
  // Entregar un zip pide permiso de escritura en el repo; registrar escritores, administrarlo.
  const documentable = new Set(documentableServices(me.data, slugs));
  const managed = new Set(manageableServices(me.data, slugs));
  const uploadServices = hub.services.filter((service) => documentable.has(service.reg_slug));
  const writerServices = hub.services.filter((service) => managed.has(service.reg_slug));

  const onLogout = useLogout(hub.notify);

  // El cliente MCP se conecta al hub, no al front: en desarrollo es el mismo
  // origen (el proxy de Vite); si el front apunta a otro, esa es la URL.
  const hubUrl = (import.meta.env.VITE_API_BASE_URL as string | undefined) || window.location.origin;

  return (
    <section className="hub-page">
      <div style={{ marginBottom: 'var(--cp-sp-4)' }}>
        <h1>{t('UX.MANAGEMENT')}</h1>
        <div style={{ fontSize: 12, color: 'var(--cp-text-secondary)', marginTop: 3 }}>
          {t('UX.MANAGEMENT_INTRO')}
        </div>
      </div>

      <SessionStrip
        me={me.data}
        isLoading={me.isLoading}
        documentableCount={uploadServices.length}
        manageableCount={writerServices.length}
        onLogout={onLogout}
      />

      <nav className="hub-section-nav" aria-label={t('UX.MANAGEMENT')}>
        {TABS.map(value => <a key={value} href={`#${routeToHash({ screen: 'docs', env: hub.environment, search: `tab=${value}` })}`} aria-current={tab === value ? 'page' : undefined}>{t(`UX.${value.toUpperCase()}`)}</a>)}
      </nav>
      <div className="hub-doc-panel" hidden={tab !== 'mcp'}>
        <ConnectCard hubUrl={hubUrl} notify={hub.notify} connectedClients={me.data?.mcp_clients} />
        {me.data?.status === 'approved' ? (
          <PersonalTokenCard hubUrl={hubUrl} hasToken={me.data.has_token ?? false} notify={hub.notify} />
        ) : null}
      </div>

      <div className="hub-doc-panel" hidden={tab !== 'upload'}>
      <UploadCard
        services={uploadServices}
        defaultEnvironment={hub.environment}
        notify={hub.notify}
        onFinished={() => {
          setRefreshKey((value) => value + 1);
          hub.reload();
        }}
      />
      </div>
      <div className="hub-doc-panel" hidden={tab !== 'coverage'}>
      <StatusCard
        environment={hub.environment}
        refreshKey={refreshKey}
        documentable={documentable}
        notify={hub.notify}
      />
      </div>
      <div className="hub-doc-panel" hidden={tab !== 'history'}><UploadsTable refreshKey={refreshKey} /></div>
      {tab === 'findings' ? <div className="hub-doc-panel"><FindingsPanel /></div> : null}
      <div className="hub-doc-panel" hidden={tab !== 'writers'}><WritersCard services={writerServices} hubUrl={hubUrl} notify={hub.notify} /></div>
    </section>
  );
}
