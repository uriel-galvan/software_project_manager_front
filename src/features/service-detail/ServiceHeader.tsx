import { useTranslation } from 'react-i18next';
import { HealthDot } from '@/components/common/HealthDot';
import { ServiceRef } from '@/components/common/ServiceRef';
import { useHealthCopy } from '@/features/health/useHealthCopy';
import { daysSince, formatDate } from '@/utils/format';
import { cleanPlaceholder } from '@/utils/placeholder';
import type { ServiceDetail } from '@/types/api';
import type { HealthView } from '@/types/ui';

/** Un manifest de más de dos semanas ya merece una mirada. */
const STALE_MANIFEST_DAYS = 14;

export type ServiceTab = 'endpoints' | 'calls' | 'dependencies' | 'code' | 'guides' | 'notes' | 'admin' | 'data';

interface ServiceHeaderProps {
  service: ServiceDetail;
  /** Entorno activo: los alias de red son por entorno, no globales. */
  environment: string;
  health: HealthView;
  endpointCount: number;
  activeTab: ServiceTab;
  canManage: boolean;
  technicalOnly?: boolean;
  onTabChange: (tab: ServiceTab) => void;
  /** Abre la pantalla del modelo de datos; sin él no se ofrece la entrada. */
  onOpenData?: () => void;
  onOpenHealth: () => void;
}

export function ServiceHeader(props: ServiceHeaderProps): React.ReactElement {
  const { t } = useTranslation();
  const copy = useHealthCopy();
  const manifestAt = props.health.raw?.last_manifest_at ?? null;
  const hosts = props.service.hosts.filter(
    (host) => host.regd1_environment === props.environment,
  );
  const isManifestStale = daysSince(manifestAt) > STALE_MANIFEST_DAYS;

  const tabStyle = (tab: ServiceTab): React.CSSProperties => ({
    padding: '8px 13px',
    fontSize: 14,
    fontWeight: 500,
    border: 0,
    background: 'transparent',
    cursor: 'pointer',
    color: props.activeTab === tab ? 'var(--cp-text-primary)' : 'var(--cp-text-secondary)',
    borderBottom: `2px solid ${
      props.activeTab === tab ? 'var(--cp-primary-500)' : 'transparent'
    }`,
  });

  return (
    <div
      style={{
        padding: '20px var(--cp-sp-5) 0',
        background: 'var(--cp-bg-card)',
        borderBottom: '1px solid var(--cp-border)',
      }}
    >
      <div className="hub-service-header-main">
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--cp-sp-3)' }}>
          <ServiceRef slug={props.service.reg_slug} size={30} iconOnly />
          <div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--cp-sp-3)' }}>
              <h1 style={{ fontSize: 20 }}>
                {props.service.reg_name || props.service.reg_slug}
              </h1>
              <span className="cp-code" style={{ fontSize: 12, color: 'var(--cp-text-secondary)' }}>
                {props.service.reg_slug}
              </span>
            </div>
            <div style={{ fontSize: 12, color: 'var(--cp-text-secondary)', marginTop: 2 }}>
              {props.service.reg_description || '—'}
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--cp-sp-2)',
                marginTop: 4,
                flexWrap: 'wrap',
              }}
            >
              <span style={{ fontSize: 'var(--cp-fs-small)', color: 'var(--cp-text-secondary)' }}>
                {t('SERVICE.HOSTS')}
              </span>
              {hosts.length === 0 ? (
                <span style={{ fontSize: 'var(--cp-fs-small)', color: 'var(--cp-text-muted)' }}>—</span>
              ) : (
                hosts.map((host) => (
                  <span key={host.regd1_index} className="cp-tag cp-code">
                    {host.regd1_host}
                  </span>
                ))
              )}
              {props.service.reg_repo_url ? (
                <a
                  href={props.service.reg_repo_url}
                  target="_blank"
                  rel="noreferrer"
                  style={{ fontSize: 11 }}
                >
                  {t('SERVICE.REPO')}
                </a>
              ) : null}
            </div>
          </div>
        </div>

        <div className="hub-service-metadata"
          style={{
            marginLeft: 'auto',
            display: 'flex',
            border: '1px solid var(--cp-border)',
            borderRadius: 'var(--cp-r)',
            overflow: 'hidden',
          }}
        >
          <MetaCell label={t('SERVICE.TEAM')}>
            <span className="cp-code">{cleanPlaceholder(props.service.reg_owner_team) || '—'}</span>
          </MetaCell>
          <MetaCell label={t('SERVICE.MANIFEST')}>
            <span className="cp-code">{formatDate(manifestAt)}</span>
            <span
              style={{
                marginLeft: 6,
                fontSize: 'var(--cp-fs-small)',
                color: isManifestStale ? 'var(--cp-warning)' : 'var(--cp-text-secondary)',
              }}
            >
              {copy.relative(manifestAt)}
            </span>
          </MetaCell>
          <button
            type="button"
            onClick={props.onOpenHealth}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--cp-sp-3)',
              padding: '8px var(--cp-sp-4)',
              border: 0,
              cursor: 'pointer',
              textAlign: 'left',
              background: 'var(--cp-bg-inset)',
            }}
          >
            <HealthDot
              status={props.health.status}
              label={copy.label(props.health.status)}
              tooltip={copy.tooltip(props.health, true)}
            />
            <span style={{ fontSize: 'var(--cp-fs-small)', color: 'var(--cp-text-secondary)' }}>
              {t('SERVICE.LAST_BATCH', {
                value: copy.relative(props.health.raw?.last_batch_at),
              })}
            </span>
          </button>
        </div>
      </div>

      <div className="hub-service-tabs">
        <button
          type="button"
          style={tabStyle('endpoints')}
          aria-current={props.activeTab === 'endpoints' ? 'page' : undefined}
          onClick={() => props.onTabChange('endpoints')}
        >
          {t('SERVICE.TAB_ENDPOINTS')}{' '}
          <span className="cp-code" style={{ color: 'var(--cp-text-secondary)' }}>
            {props.endpointCount}
          </span>
        </button>
        {props.service.is_frontend ? (
          <button
            type="button"
            style={tabStyle('calls')}
            aria-current={props.activeTab === 'calls' ? 'page' : undefined}
            onClick={() => props.onTabChange('calls')}
          >
            {t('FRONTCALLS.TAB')}
          </button>
        ) : null}
        <button
          type="button"
          style={tabStyle('dependencies')}
          aria-current={props.activeTab === 'dependencies' ? 'page' : undefined}
          onClick={() => props.onTabChange('dependencies')}
        >
          {t('SERVICE.TAB_DEPENDENCIES')}
        </button>
        <button
          type="button"
          style={tabStyle('code')}
          aria-current={props.activeTab === 'code' ? 'page' : undefined}
          onClick={() => props.onTabChange('code')}
        >
          {t('CODEGRAPH.TAB')}
        </button>
        {props.onOpenData ? (
          <button type="button" style={tabStyle('data')} onClick={props.onOpenData}>
            {t('DATAMODEL.TAB')}
          </button>
        ) : null}
        {!props.technicalOnly && <>
        <button
          type="button"
          style={tabStyle('guides')}
          aria-current={props.activeTab === 'guides' ? 'page' : undefined}
          onClick={() => props.onTabChange('guides')}
        >
          {t('UX.MANUALS')}
        </button>
        <button
          type="button"
          style={tabStyle('notes')}
          aria-current={props.activeTab === 'notes' ? 'page' : undefined}
          onClick={() => props.onTabChange('notes')}
        >
          {t('UX.TECHNICAL_NOTES')}
        </button>
        </>}
        {props.canManage && !props.technicalOnly ? (
          <button
            type="button"
            style={{ ...tabStyle('admin'), marginLeft: 'auto' }}
            aria-current={props.activeTab === 'admin' ? 'page' : undefined}
            onClick={() => props.onTabChange('admin')}
          >
            {t('SERVICE.TAB_ADMIN')}
          </button>
        ) : null}
      </div>
    </div>
  );
}

function MetaCell({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}): React.ReactElement {
  return (
    <div style={{ padding: '8px var(--cp-sp-4)', borderRight: '1px solid var(--cp-border)' }}>
      <div
        style={{
          fontSize: 'var(--cp-fs-small)',
          fontWeight: 600,
          letterSpacing: '.06em',
          textTransform: 'uppercase',
          color: 'var(--cp-text-secondary)',
        }}
      >
        {label}
      </div>
      <div style={{ fontSize: 12, marginTop: 2 }}>{children}</div>
    </div>
  );
}
