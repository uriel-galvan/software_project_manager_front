/** DUMB — cuenta de endpoints visibles, limpiar filtros y control de agrupación. */
import { useTranslation } from 'react-i18next';
import type { EndpointSortKey } from '@/types/ui';

interface EndpointListToolbarProps {
  visibleCount: number;
  totalCount: number;
  sortKey: EndpointSortKey;
  hasFilters: boolean;
  isGrouped: boolean;
  /** Con filtros o un solo grupo todo se muestra abierto y expandir/contraer no aplica. */
  canCollapse: boolean;
  onClearFilters: () => void;
  onToggleGrouping: () => void;
  onExpandAll: () => void;
  onCollapseAll: () => void;
}

const SORT_LABEL: Record<EndpointSortKey, string> = {
  consumers: 'ENDPOINTS.SORT_CONSUMERS',
  outgoing: 'ENDPOINTS.SORT_OUTGOING',
  calls: 'ENDPOINTS.SORT_CALLS',
  path: 'ENDPOINTS.SORT_PATH',
};

export function EndpointListToolbar(props: EndpointListToolbarProps): React.ReactElement {
  const { t } = useTranslation();
  return (
    <div className="hub-endpoint-toolbar">
      <span>
        {t('ENDPOINTS.COUNT_LABEL', { visible: props.visibleCount, total: props.totalCount, sort: t(SORT_LABEL[props.sortKey]) })}
      </span>
      {props.hasFilters ? (
        <button type="button" className="hub-link-button" onClick={props.onClearFilters}>
          {t('COMMON.CLEAR_FILTERS')}
        </button>
      ) : null}
      <span className="hub-endpoint-toolbar-end">
        {props.isGrouped && props.canCollapse ? (
          <>
            <button type="button" className="hub-link-button" onClick={props.onExpandAll}>{t('UX.EXPAND_ALL')}</button>
            <button type="button" className="hub-link-button" onClick={props.onCollapseAll}>{t('UX.COLLAPSE_ALL')}</button>
          </>
        ) : null}
        <button type="button" className="hub-link-button" onClick={props.onToggleGrouping}>
          {props.isGrouped ? t('UX.SHOW_FLAT_LIST') : t('UX.GROUP_BY_TAG')}
        </button>
      </span>
    </div>
  );
}
