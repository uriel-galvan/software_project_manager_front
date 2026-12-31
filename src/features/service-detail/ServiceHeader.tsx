/** DUMB — cabecera de la ficha: identidad del servicio, su estado y las cinco pestañas. */
import { useTranslation } from 'react-i18next';
import { HealthDot } from '@/components/common/HealthDot';
import { Icon } from '@/components/common/Icon';
import { ServiceRef } from '@/components/common/ServiceRef';
import { useHealthCopy } from '@/features/health/useHealthCopy';
import { daysSince, formatDate } from '@/utils/format';
import type { ServiceDetail } from '@/types/api';
import type { HealthView } from '@/types/ui';
import type { ServiceTab } from './serviceTabs';
import './service-detail.css';

/** Un manifest de más de dos semanas ya merece una mirada. */
const STALE_MANIFEST_DAYS = 14;

interface ServiceHeaderProps {
  service: ServiceDetail;
  health: HealthView;
  endpointCount: number;
  activeTab: ServiceTab;
  /** Quien puede administrar el servicio ve «Ajustes del servicio». */
  canManage: boolean;
  onTabChange: (tab: ServiceTab) => void;
  onOpenHealth: () => void;
}

interface TabDef {
  tab: ServiceTab;
  labelKey: string;
  count?: number;
}

export function ServiceHeader(props: ServiceHeaderProps): React.ReactElement {
  const { t } = useTranslation();
  const copy = useHealthCopy();
  const manifestAt = props.health.raw?.last_manifest_at ?? null;
  const isManifestStale = daysSince(manifestAt) > STALE_MANIFEST_DAYS;

  const tabs: TabDef[] = [
    { tab: 'summary', labelKey: 'UX.SVC_TAB_SUMMARY' },
    // Un frontend no tiene endpoints propios: el «0» solo hace ruido.
    { tab: 'endpoints', labelKey: 'SERVICE.TAB_ENDPOINTS', count: props.service.is_frontend ? undefined : props.endpointCount },
    ...(props.service.is_frontend ? [{ tab: 'calls' as const, labelKey: 'FRONTCALLS.TAB' }] : []),
    { tab: 'dependencies', labelKey: 'SERVICE.TAB_DEPENDENCIES' },
    { tab: 'architecture', labelKey: 'UX.SVC_TAB_ARCHITECTURE' },
    ...(props.service.is_frontend ? [] : [{ tab: 'coverage' as const, labelKey: 'UX.SVC_TAB_COVERAGE' }]),
    { tab: 'docs', labelKey: 'UX.SVC_TAB_DOCS' },
  ];

  return (
    <header className="svc-header">
      <div className="hub-service-header-main">
        <div className="svc-identity">
          <ServiceRef slug={props.service.reg_slug} size={44} iconOnly />
          <div className="svc-identity-text">
            <div className="svc-title-row">
              <h1>{props.service.reg_name || props.service.reg_slug}</h1>
              <span className="cp-code svc-slug">{props.service.reg_slug}</span>
            </div>
            <p className="svc-description">{props.service.reg_description || t('UX.SUMMARY_MISSING')}</p>
            <div className="svc-status">
              {/* Un frontend no reporta tráfico ni publica catálogo: no tiene salud ni fecha que mostrar. */}
              {props.service.is_frontend ? null : (
                <>
                  <button type="button" className="svc-status-health" onClick={props.onOpenHealth}>
                    <HealthDot
                      status={props.health.status}
                      label={copy.label(props.health.status)}
                      tooltip={copy.tooltip(props.health, true)}
                    />
                  </button>
                  <span className={isManifestStale ? 'svc-status-stale' : undefined}>
                    {manifestAt
                      ? t('UX.SVC_CATALOG_UPDATED', { date: formatDate(manifestAt) })
                      : t('UX.SVC_CATALOG_NEVER')}
                  </span>
                </>
              )}
              {props.service.reg_repo_url ? (
                <a href={props.service.reg_repo_url} target="_blank" rel="noreferrer">{t('SERVICE.REPO')}</a>
              ) : null}
            </div>
          </div>
        </div>
        {props.canManage ? (
          <button
            type="button"
            className="cp-btn cp-btn--ghost svc-settings"
            aria-current={props.activeTab === 'admin' ? 'page' : undefined}
            onClick={() => props.onTabChange('admin')}
          >
            <Icon name="settings" size={18} />
            {t('UX.SVC_SETTINGS')}
          </button>
        ) : null}
      </div>

      <nav className="hub-service-tabs" aria-label={t('UX.SVC_TABS')}>
        {tabs.map((item) => (
          <button
            key={item.tab}
            type="button"
            className="svc-tab"
            aria-current={props.activeTab === item.tab ? 'page' : undefined}
            onClick={() => props.onTabChange(item.tab)}
          >
            {t(item.labelKey)}
            {item.count === undefined ? null : <span className="cp-code svc-tab-count">{item.count}</span>}
          </button>
        ))}
      </nav>
    </header>
  );
}
