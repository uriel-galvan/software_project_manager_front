/** DUMB — la lista de endpoints cuyo flujo se puede ver, con buscador: elegir uno arma su flujo. */
import { useTranslation } from 'react-i18next';
import type { FlowOperations } from '@/types/codeFlow';

interface OperationPickerProps {
  data: FlowOperations | null;
  isLoading: boolean;
  selected: string | null;
  query: string;
  onQuery: (value: string) => void;
  onSelect: (operation: string) => void;
}

export function OperationPicker({ data, isLoading, selected, query, onQuery, onSelect }: OperationPickerProps): React.ReactElement {
  const { t } = useTranslation();
  const rows = data?.operations ?? [];
  return (
    <nav className="cp-card cg-panel cg-picker" aria-label={t('UX.FLOW_PICKER_ARIA')} data-testid="operation-picker">
      <h2>{t('UX.FLOW_PICKER_TITLE')} <span className="cg-muted">({data?.total ?? 0})</span></h2>
      <input type="search" className="cp-input" value={query} placeholder={t('UX.FLOW_PICKER_SEARCH')}
        aria-label={t('UX.FLOW_PICKER_SEARCH')} onChange={(event) => onQuery(event.target.value)} />
      {isLoading && rows.length === 0 ? <p className="cg-muted" role="status">{t('UX.FLOW_LOADING')}</p> : null}
      {!isLoading && rows.length === 0 ? <p className="cg-muted">{t('UX.FLOW_PICKER_EMPTY')}</p> : null}
      <ul className="cg-picker-list">
        {rows.map((row) => (
          <li key={row.operation}>
            <button type="button" className={`cg-picker-item${row.operation === selected ? ' is-selected' : ''}`}
              aria-current={row.operation === selected ? 'true' : undefined} onClick={() => onSelect(row.operation)}>
              <span className="cp-code"><span className="cg-method">{row.method}</span> {row.route}</span>
              <span className="cg-muted">{row.description || t('UX.FLOW_NO_DESCRIPTION')}</span>
            </button>
          </li>
        ))}
      </ul>
      {data && data.total > rows.length ? <p className="cg-muted">{t('UX.FLOW_PICKER_MORE', { count: data.total - rows.length })}</p> : null}
    </nav>
  );
}
