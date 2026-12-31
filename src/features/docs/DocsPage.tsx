/** SMART — Documentar: entregar documentación (zip), su cobertura y hallazgos, el historial de cargas y cómo conectar Claude Code. */
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchDocStatus, fetchMe } from '@/api/docs.api';
import { useRouteQuery } from '@/hooks/useRouteQuery';
import { routeToHash } from '@/hooks/useHashRoute';
import { useAsync } from '@/hooks/useAsync';
import { documentableServices, manageableServices } from '@/utils/docs';
import { isHubAdmin } from '@/utils/permissions';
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
import { useEnvironment, useMe, useNotify, useReload, useServices } from '@/stores/hubSelectors';

const TABS = ['upload', 'coverage', 'history', 'mcp', 'writers'] as const;
type DocsTab = typeof TABS[number];

export function DocsPage(): React.ReactElement {
  const { t } = useTranslation();
  const hubEnvironment = useEnvironment();
  const hubMe = useMe();
  const hubNotify = useNotify();
  const reload = useReload();
  const hubServices = useServices();
  const [query] = useRouteQuery();
  // `findings` era una pestaña propia: ahora vive dentro de Cobertura.
  const requestedTab = query.get('tab') === 'findings' ? 'coverage' : query.get('tab') || 'upload';
  const tab: DocsTab = TABS.find((value) => value === requestedTab) ?? 'upload';
  // `me` también entrega la cookie CSRF que las escrituras necesitan.
  const me = useAsync<Me>((signal) => fetchMe(signal), []);
  const [refreshKey, setRefreshKey] = useState<number>(0);

  const slugs = hubServices.map((service) => service.reg_slug);
  // Entregar un zip pide permiso de escritura en el repo; registrar escritores, administrarlo.
  const documentable = new Set(documentableServices(me.data, slugs));
  const managed = new Set(manageableServices(me.data, slugs));
  const uploadServices = hubServices.filter((service) => documentable.has(service.reg_slug));
  const writerServices = hubServices.filter((service) => managed.has(service.reg_slug));

  const onLogout = useLogout(hubNotify);
  // El estado de documentación alimenta el resumen lateral de «Entregar» y la insignia de «Cobertura».
  const docStatus = useAsync((signal) => fetchDocStatus(hubEnvironment, undefined, signal), [hubEnvironment, refreshKey]);
  const statuses = docStatus.data?.services ?? [];
  const toReview = statuses.reduce((sum, row) => sum + row.pending_analysis, 0);
  const coverageHref = `#${routeToHash({ screen: 'docs', env: hubEnvironment, search: 'tab=coverage' })}`;

  // El cliente MCP se conecta al hub, no al front: en desarrollo es el mismo
  // origen (el proxy de Vite); si el front apunta a otro, esa es la URL.
  const hubUrl = (import.meta.env.VITE_API_BASE_URL as string | undefined) || window.location.origin;

  // Quien administra el hub gestiona los escritores en Administración › Conexiones MCP; aquí queda para quien administra servicios sueltos.
  const writersMoved = isHubAdmin(hubMe);
  const visibleTabs = TABS.filter((value) => value !== 'writers' || (!writersMoved && writerServices.length > 0));
  useEffect(() => {
    if (tab === 'writers' && writersMoved) window.location.replace(`#${routeToHash({ screen: 'access', env: hubEnvironment, search: 'tab=writers' })}`);
  }, [tab, writersMoved, hubEnvironment]);

  return (
    <section className="hub-page">
      <div className="hub-page-heading">
        <h1>{t('UX.MANAGEMENT')}</h1>
        <p className="hub-muted">{t('UX.MANAGEMENT_INTRO')}</p>
      </div>

      <nav className="hub-section-nav" aria-label={t('UX.MANAGEMENT')}>
        {visibleTabs.map((value) => (
          <a key={value} href={`#${routeToHash({ screen: 'docs', env: hubEnvironment, search: `tab=${value}` })}`} aria-current={tab === value ? 'page' : undefined}>
            {t(`UX.${value.toUpperCase()}`)}
            {value === 'coverage' && toReview > 0 ? <span className="hub-nav-badge">{toReview}</span> : null}
          </a>
        ))}
      </nav>

      <SessionStrip
        me={me.data}
        isLoading={me.isLoading}
        documentableCount={uploadServices.length}
        manageableCount={writerServices.length}
        onLogout={onLogout}
      />

      <div className="hub-doc-panel" hidden={tab !== 'upload'}>
        <UploadCard
          services={uploadServices}
          defaultEnvironment={hubEnvironment}
          notify={hubNotify}
          statuses={statuses}
          onOpenCoverage={() => { window.location.hash = coverageHref; }}
          onFinished={() => {
            setRefreshKey((value) => value + 1);
            reload();
          }}
        />
      </div>
      <div className="hub-doc-panel" hidden={tab !== 'coverage'}>
        <StatusCard environment={hubEnvironment} refreshKey={refreshKey} documentable={documentable} notify={hubNotify} />
        {tab === 'coverage' ? <FindingsPanel /> : null}
      </div>
      <div className="hub-doc-panel" hidden={tab !== 'history'}><UploadsTable refreshKey={refreshKey} /></div>
      <div className="hub-doc-panel" hidden={tab !== 'mcp'}>
        <ConnectCard hubUrl={hubUrl} notify={hubNotify} connectedClients={me.data?.mcp_clients} />
        {me.data?.status === 'approved' ? (
          <PersonalTokenCard hubUrl={hubUrl} hasToken={me.data.has_token ?? false} notify={hubNotify} />
        ) : null}
      </div>
      <div className="hub-doc-panel" hidden={tab !== 'writers'}><WritersCard services={writerServices} hubUrl={hubUrl} notify={hubNotify} /></div>
    </section>
  );
}
