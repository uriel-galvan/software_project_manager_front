import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CallVolume } from '@/components/common/CallVolume';
import { EmptyState } from '@/components/common/EmptyState';
import { MethodBadge } from '@/components/common/MethodBadge';
import { Skeleton, TableSkeleton } from '@/components/common/Skeleton';
import { SortableHeader } from '@/components/common/SortableHeader';
import { useEndpointMarks } from '@/hooks/useEndpointMarks';
import { routeToHash } from '@/hooks/useHashRoute';
import { UNTAGGED_GROUP, type EndpointGroup } from '@/utils/endpointGroups';
import { groupByPath } from '@/utils/endpointPaths';
import type { EndpointSummary, Environment } from '@/types/api';
import type { EndpointSortKey, EndpointTraffic, SortDirection } from '@/types/ui';

interface EndpointsTableProps {
  endpoints: EndpointSummary[];
  traffic: Map<number, EndpointTraffic>;
  isLoading: boolean;
  isTrafficLoading: boolean;
  windowDays: number;
  environment: Environment;
  sortKey: EndpointSortKey;
  sortDirection: SortDirection;
  failedIds: ReadonlySet<number>;
  onRetryTraffic: () => void;
  onSort: (key: EndpointSortKey) => void;
  onOpenEndpoint: (id: number) => void;
  emptyHint: string;
  /** Si viene, los endpoints se muestran en grupos colapsables dentro de la misma tabla. */
  groups?: EndpointGroup[];
  openGroups?: ReadonlySet<string>;
  onToggleGroup?: (key: string) => void;
}

export function EndpointsTable(props: EndpointsTableProps): React.ReactElement {
  const { t } = useTranslation();
  const buildMarks = useEndpointMarks();
  const [openPaths, setOpenPaths] = useState<ReadonlySet<string>>(new Set());
  const togglePath = (path: string): void => setOpenPaths((current) => {
    const next = new Set(current);
    if (!next.delete(path)) next.add(path);
    return next;
  });
  const header = (key: EndpointSortKey, label: string): React.ReactElement => (
    <th
      scope="col"
      aria-sort={
        props.sortKey === key
          ? props.sortDirection === 'asc'
            ? 'ascending'
            : 'descending'
          : 'none'
      }
      className={key === 'path' ? undefined : 'cp-num'}
    >
      <SortableHeader
        label={label}
        sortKey={key}
        activeKey={props.sortKey}
        direction={props.sortDirection}
        onSort={props.onSort}
        align={key === 'path' ? 'left' : 'right'}
      />
    </th>
  );
  const renderRow = (endpoint: EndpointSummary, isNested = false): React.ReactElement => {
    const stats = props.traffic.get(endpoint.regd3_index);
    const marks = buildMarks({
      endpoint,
      consumers: stats?.consumers ?? null,
      calls: stats?.calls ?? null,
    });
    const isHot = marks.some((mark) => mark.id === 'retired_hot');
    return (
      <tr
        key={endpoint.regd3_index}
        className={isNested ? 'hub-path-action' : undefined}
        style={{
          background: isHot ? 'var(--cp-error-surface)' : undefined,
        }}
      >
        <td>
          <MethodBadge method={endpoint.regd3_method} />
        </td>
        <td className="hub-path">
          <a
            className="cp-code"
            href={`#${routeToHash({ screen: 'endpoint', env: props.environment, slug: endpoint.service, endpointId: endpoint.regd3_index })}`}
            onClick={(event) => {
              if (!event.ctrlKey && !event.metaKey && !event.shiftKey) {
                event.preventDefault();
                props.onOpenEndpoint(endpoint.regd3_index);
              }
            }}
          >
            {endpoint.regd3_path_template}
          </a>
        </td>
        <td>{endpoint.regd3_summary || '—'}</td>
        <td>
          {endpoint.regd3_tags.map((tag) => (
            <span className="cp-tag" key={tag}>
              {tag}
            </span>
          ))}
        </td>
        <td className="cp-num">
          {stats ? (
            stats.consumers
          ) : props.isTrafficLoading && !props.failedIds.has(endpoint.regd3_index) ? (
            <Skeleton width={24} />
          ) : (
            '—'
          )}
        </td>
        <td className="cp-num">
          {stats ? (
            stats.outgoing
          ) : props.isTrafficLoading && !props.failedIds.has(endpoint.regd3_index) ? (
            <Skeleton width={24} />
          ) : (
            '—'
          )}
        </td>
        <td className="cp-num">
          {stats ? (
            <CallVolume value={stats.calls} />
          ) : props.isTrafficLoading && !props.failedIds.has(endpoint.regd3_index) ? (
            <Skeleton width={24} />
          ) : (
            '—'
          )}
        </td>
        <td>
          {marks.map((mark) => (
            <span
              key={mark.id}
              title={mark.tip}
              className="cp-tag"
              style={{ background: mark.bg, color: mark.fg }}
            >
              {mark.label}
            </span>
          ))}
        </td>
      </tr>
    );
  };
  /** Una ruta con varios métodos es una sola fila con sus métodos; al abrirla salen sus acciones. */
  const renderPaths = (endpoints: readonly EndpointSummary[]): React.ReactElement[] =>
    groupByPath(endpoints).flatMap((row) => {
      const [only] = row.endpoints;
      if (row.endpoints.length === 1 && only) return [renderRow(only)];
      const isOpen = openPaths.has(row.path);
      const calls = row.endpoints.reduce((sum, endpoint) => sum + (props.traffic.get(endpoint.regd3_index)?.calls ?? 0), 0);
      const hasTraffic = row.endpoints.some((endpoint) => props.traffic.has(endpoint.regd3_index));
      const summary = (
        <tr key={`path:${row.path}`} className="hub-path-group">
          <td>
            <button type="button" className="hub-group-toggle" aria-expanded={isOpen}
              aria-label={t('UX.TOGGLE_PATH', { path: row.path })} onClick={() => togglePath(row.path)}>
              <span aria-hidden="true">{isOpen ? '▾' : '▸'}</span>
              {row.endpoints.map((endpoint) => <MethodBadge key={endpoint.regd3_index} method={endpoint.regd3_method} />)}
            </button>
          </td>
          <td className="hub-path"><span className="cp-code">{row.path}</span></td>
          <td>{t('UX.PATH_ACTIONS', { count: row.endpoints.length })}</td>
          <td />
          <td className="cp-num" />
          <td className="cp-num" />
          <td className="cp-num">{hasTraffic ? <CallVolume value={calls} /> : '—'}</td>
          <td />
        </tr>
      );
      return isOpen ? [summary, ...row.endpoints.map((endpoint) => renderRow(endpoint, true))] : [summary];
    });
  const hasFailures = props.endpoints.some((endpoint) => props.failedIds.has(endpoint.regd3_index));
  return (
    <>
      {hasFailures && (
        <div className="cp-banner cp-banner--warning hub-traffic-warning" role="status">
          <span>{t('UX.TRAFFIC_ERROR')}</span>
          <button className="cp-btn cp-btn--ghost" type="button" onClick={props.onRetryTraffic}>
            {t('UX.RETRY_METRICS')}
          </button>
        </div>
      )}
      {props.isLoading ? (
        <TableSkeleton columns="1fr 1fr 1fr" rows={5} />
      ) : (
        <div className="cp-card hub-table-scroll">
          <table className="hub-data-table">
            <caption className="hub-sr-only">{t('SERVICE.TAB_ENDPOINTS')}</caption>
            <thead>
              <tr>
                <th scope="col">{t('ENDPOINTS.COL_METHOD')}</th>
                {header('path', t('ENDPOINTS.COL_PATH'))}
                <th scope="col">{t('ENDPOINTS.COL_SUMMARY')}</th>
                <th scope="col">{t('ENDPOINTS.COL_TAGS')}</th>
                {header('consumers', t('ENDPOINTS.COL_CONSUMERS'))}
                {header('outgoing', t('ENDPOINTS.COL_OUTGOING'))}
                {header('calls', t('UX.API_WINDOW'))}
                <th scope="col">{t('ENDPOINTS.COL_STATE')}</th>
              </tr>
            </thead>
            {props.groups && props.endpoints.length > 0 ? (
              props.groups.map((group) => {
                const isOpen = props.openGroups?.has(group.key) ?? true;
                const name = group.key === UNTAGGED_GROUP ? t(group.kind === 'module' ? 'UX.NO_MODULE' : 'UX.UNTAGGED') : group.label;
                return (
                  <tbody key={group.key || '__untagged'} className="hub-endpoint-group">
                    <tr>
                      <th scope="rowgroup" colSpan={8}>
                        <button
                          type="button"
                          className="hub-group-toggle"
                          aria-expanded={isOpen}
                          aria-label={t('UX.TOGGLE_GROUP', { group: name })}
                          onClick={() => props.onToggleGroup?.(group.key)}
                        >
                          <span aria-hidden="true">{isOpen ? '▾' : '▸'}</span>
                          <span>{name}</span>
                          <span className="cp-code hub-group-count">{t('UX.GROUP_COUNT', { count: group.endpoints.length })}</span>
                        </button>
                      </th>
                    </tr>
                    {isOpen ? renderPaths(group.endpoints) : null}
                  </tbody>
                );
              })
            ) : (
              <tbody>
                {renderPaths(props.endpoints)}
                {props.endpoints.length === 0 && (
                  <tr>
                    <td colSpan={8}>
                      <EmptyState compact title={t('ENDPOINTS.NONE_MATCH')} body={props.emptyHint} />
                    </td>
                  </tr>
                )}
              </tbody>
            )}
          </table>
        </div>
      )}
    </>
  );
}
