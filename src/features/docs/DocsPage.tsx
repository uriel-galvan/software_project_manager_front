/** SMART — entrega de documentación (zip) y administración de los escritores del MCP. */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchMe, logout } from '@/api/docs.api';
import { ApiError } from '@/api/client';
import { useHub } from '@/features/shell/HubContext';
import { useAsync } from '@/hooks/useAsync';
import { documentableServices, manageableServices } from '@/utils/docs';
import { suppress } from '@/utils/autoLogin';
import { ConnectCard } from './ConnectCard';
import { SessionStrip } from './SessionStrip';
import { StatusCard } from './StatusCard';
import { UploadCard } from './UploadCard';
import { UploadsTable } from './UploadsTable';
import { WritersCard } from './WritersCard';
import type { Me } from '@/types/api';

export function DocsPage(): React.ReactElement {
  const { t } = useTranslation();
  const hub = useHub();
  // `me` también entrega la cookie CSRF que las escrituras necesitan.
  const me = useAsync<Me>((signal) => fetchMe(signal), []);
  const [refreshKey, setRefreshKey] = useState<number>(0);

  const slugs = hub.services.map((service) => service.reg_slug);
  // Entregar un zip pide permiso de escritura en el repo; registrar escritores, administrarlo.
  const documentable = new Set(documentableServices(me.data, slugs));
  const managed = new Set(manageableServices(me.data, slugs));
  const uploadServices = hub.services.filter((service) => documentable.has(service.reg_slug));
  const writerServices = hub.services.filter((service) => managed.has(service.reg_slug));

  const onLogout = (): void => {
    logout()
      .then(() => {
        suppress(); // cerró sesión a propósito: no se vuelve a entrar solo en esta pestaña
        window.location.reload();
      })
      .catch((cause: unknown) =>
        hub.notify(cause instanceof ApiError ? cause.message : String(cause), 'error'),
      );
  };

  // El cliente MCP se conecta al hub, no al front: en desarrollo es el mismo
  // origen (el proxy de Vite); si el front apunta a otro, esa es la URL.
  const hubUrl = (import.meta.env.VITE_API_BASE_URL as string | undefined) || window.location.origin;

  return (
    <div style={{ flex: 1, padding: '20px var(--cp-sp-5) 48px', maxWidth: 1180 }}>
      <div style={{ marginBottom: 'var(--cp-sp-4)' }}>
        <h1>{t('DOCS.TITLE')}</h1>
        <div style={{ fontSize: 12, color: 'var(--cp-text-secondary)', marginTop: 3 }}>
          {t('DOCS.SUBTITLE')}
        </div>
      </div>

      <SessionStrip
        me={me.data}
        isLoading={me.isLoading}
        documentableCount={uploadServices.length}
        manageableCount={writerServices.length}
        onLogout={onLogout}
      />

      <ConnectCard hubUrl={hubUrl} notify={hub.notify} />

      <UploadCard
        services={uploadServices}
        defaultEnvironment={hub.environment}
        notify={hub.notify}
        onFinished={() => {
          setRefreshKey((value) => value + 1);
          hub.reload();
        }}
      />
      <StatusCard
        environment={hub.environment}
        refreshKey={refreshKey}
        documentable={documentable}
        notify={hub.notify}
      />
      <UploadsTable refreshKey={refreshKey} />
      <WritersCard services={writerServices} hubUrl={hubUrl} notify={hub.notify} />
    </div>
  );
}
