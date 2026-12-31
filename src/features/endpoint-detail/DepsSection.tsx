import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchDependencies } from '@/api/registry.api';
import { Icon } from '@/components/common/Icon';
import { HealthBanner } from '@/features/health/HealthBanner';
import { useAsync } from '@/hooks/useAsync';
import { useHealthCopy } from '@/features/health/useHealthCopy';
import { statusOf } from '@/utils/health';
import { ConsumersPanel } from './ConsumersPanel';
import { DeclaredOnlyPanel } from './DeclaredOnlyPanel';
import { DependencyGraphView } from './DependencyGraphView';
import { OutgoingPanel } from './OutgoingPanel';
import { useDependencyGraph } from './useDependencyGraph';
import type { ConsumersPayload, EndpointDetail } from '@/types/api';
import { useEnvironment, useHubView, useOpenHealthPanel, useServiceName, useSetWindowDays, useWindowDays } from '@/stores/hubSelectors';

const WINDOW_OPTIONS: readonly number[] = [7, 30, 90];

interface DepsSectionProps {
  endpoint: EndpointDetail;
  consumers: ConsumersPayload | null;
  isFullScreen: boolean;
  onOpenFullScreen: () => void;
  onOpenEndpoint: (service: string, endpointId: number) => void;
  onOpenService: (slug: string) => void;
}

export function DepsSection(props: DepsSectionProps): React.ReactElement {
  const { t } = useTranslation();
  const environment = useEnvironment();
  const openHealthPanel = useOpenHealthPanel();
  const setWindowDays = useSetWindowDays();
  const windowDays = useWindowDays();
  const { unreliable } = useHubView();
  const copy = useHealthCopy();
  const serviceName = useServiceName();

  const [isGraphOpen, setIsGraphOpen] = useState<boolean>(false);
  const [depth, setDepth] = useState<number>(2);
  const [minVolume, setMinVolume] = useState<number>(0);

  const observed = props.consumers?.consumers ?? [];
  const outgoing = useAsync(
    (signal) => fetchDependencies(props.endpoint.regd3_index, signal),
    [props.endpoint.regd3_index],
  );
  const graph = useDependencyGraph(
    props.endpoint,
    observed,
    outgoing.data?.calls,
    environment,
    depth,
    isGraphOpen,
  );

  const emptyBody = `${t('UX.API_WINDOW')} ${
    unreliable.length
      ? t('ENDPOINT.NO_INCOMING_UNRELIABLE', {
          count: unreliable.length,
          services: unreliable.map((row) => row.service).join(', '),
        })
      : t('ENDPOINT.NO_INCOMING_RELIABLE')
  }`;

  return (
    <div style={{ padding: 'var(--cp-sp-5) var(--cp-sp-5) 0' }}>
      {unreliable.map((row) => {
        const view = { status: statusOf(row), raw: row };
        const name = serviceName(row.service);
        return (
          <div key={row.service} style={{ marginBottom: 'var(--cp-sp-4)' }}>
            <HealthBanner
              status={view.status}
              title={copy.warningTitle(view, name)}
              detail={copy.warningDetail(view, name, environment)}
              actionLabel={t('HEALTH.WARN_ACTION', { slug: row.service })}
              onAction={() => openHealthPanel(row.service)}
            />
          </div>
        );
      })}

      <div className="hub-graph-toolbar"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--cp-sp-3)',
          marginBottom: 'var(--cp-sp-4)',
        }}
      >
        <span
          style={{
            fontSize: 'var(--cp-fs-small)',
            fontWeight: 600,
            letterSpacing: '.06em',
            textTransform: 'uppercase',
            color: 'var(--cp-text-secondary)',
          }}
        >
          {t('UX.API_WINDOW')}
        </span>
        <div className="cp-seg">
          {WINDOW_OPTIONS.map((days) => (
            <button
              key={days}
              type="button"
              aria-pressed={windowDays === days}
              onClick={() => setWindowDays(days)}
            >
              {t('COMMON.DAYS_SHORT', { count: days })}
            </button>
          ))}
        </div>
        <span style={{ fontSize: 12, color: 'var(--cp-text-secondary)' }}>
          {t('UX.WINDOW_SCOPE')}
        </span>
        <button
          type="button"
          disabled={props.isFullScreen}
          onClick={props.onOpenFullScreen}
          style={{
            marginLeft: 'auto',
            border: 0,
            background: 'transparent',
            fontSize: 12,
            fontWeight: 600,
            cursor: props.isFullScreen ? 'default' : 'pointer',
            color: props.isFullScreen
              ? 'var(--cp-text-muted)'
              : 'var(--cp-primary-500)',
          }}
        >
          {t(props.isFullScreen ? 'ENDPOINT.ALREADY_FULLSCREEN' : 'ENDPOINT.OPEN_FULLSCREEN')}
        </button>
      </div>

      <div className="hub-two-column"
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 'var(--cp-sp-4)',
          alignItems: 'start',
        }}
      >
        <ConsumersPanel
          consumers={observed}
          serviceName={serviceName}
          emptyTitle={t('ENDPOINT.NO_INCOMING_TITLE', {
            window: t('UX.API_WINDOW'),
          })}
          emptyBody={emptyBody}
          onOpenEndpoint={props.onOpenEndpoint}
        />
        <OutgoingPanel
          calls={outgoing.data?.calls ?? []}
          isLoading={outgoing.isLoading}
          hiddenTargets={outgoing.data?.hidden_targets ?? 0}
          serviceName={serviceName}
          onOpenEndpoint={props.onOpenEndpoint}
        />
        <DeclaredOnlyPanel
          declaredOnly={props.consumers?.declared_only ?? []}
          serviceName={serviceName}
          onOpenService={props.onOpenService}
        />
      </div>

      <div className="cp-card" style={{ marginTop: 'var(--cp-sp-5)' }}>
        <button
          type="button"
          onClick={() => setIsGraphOpen((current) => !current)}
          aria-expanded={isGraphOpen}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--cp-sp-3)',
            padding: '11px var(--cp-sp-4)',
            border: 0,
            background: 'transparent',
            cursor: 'pointer',
            textAlign: 'left',
            borderBottom: `1px solid ${
              isGraphOpen ? 'var(--cp-border-subtle)' : 'transparent'
            }`,
          }}
        >
          <Icon
            name={isGraphOpen ? 'expand_more' : 'chevron_right'}
            size={15}
            color="var(--cp-text-secondary)"
          />
          <span style={{ fontSize: 13, fontWeight: 600 }}>{t('ENDPOINT.GRAPH')}</span>
          <span style={{ fontSize: 'var(--cp-fs-small)', color: 'var(--cp-text-secondary)' }}>
            {t('ENDPOINT.GRAPH_HINT')}
          </span>
        </button>

        {isGraphOpen ? (
          <DependencyGraphView
            graph={graph}
            depth={depth}
            minVolume={minVolume}
            onDepthChange={setDepth}
            onMinVolumeChange={setMinVolume}
            onOpenEndpoint={props.onOpenEndpoint}
            serviceName={serviceName}
          />
        ) : null}
      </div>
    </div>
  );
}
