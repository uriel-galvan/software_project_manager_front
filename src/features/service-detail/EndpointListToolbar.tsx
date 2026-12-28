/** DUMB — cuenta de endpoints visibles, limpiar filtros y control de agrupación. */
import { useTranslation } from 'react-i18next';

interface EndpointListToolbarProps {
  visibleCount: number;
  totalCount: number;
  undocumentedCount: number;
  hasFilters: boolean;
  isGrouped: boolean;
  /** Con filtros o un solo grupo todo se muestra abierto y expandir/contraer no aplica. */
  canCollapse: boolean;
  onClearFilters: () => void;
  onToggleGrouping: () => void;
  onExpandAll: () => void;
  onCollapseAll: () => void;
}

export function EndpointListToolbar(props: EndpointListToolbarProps): React.ReactElement {
  const { t } = useTranslation();
  return (
    <div className="hub-endpoint-toolbar">
      <span>
        {t('UX.EP_SHOWING', { visible: props.visibleCount, total: props.totalCount })}
        {props.undocumentedCount > 0 ? ` · ${t('UX.EP_UNDOCUMENTED_COUNT', { count: props.undocumentedCount })}` : ''}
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
