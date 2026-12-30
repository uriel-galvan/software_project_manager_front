/** DUMB — buscador de módulos, umbral de importaciones y «solo este módulo y sus vecinos» del mapa de módulos. */
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/common/Icon';
import { IMPORT_THRESHOLDS } from './flow/flowModel';

interface MapToolbarProps {
  query: string;
  onQuery: (value: string) => void;
  matches: number;
  threshold: number;
  onThreshold: (value: number) => void;
  hiddenEdges: number;
  /** Hay un módulo elegido y el grafo es grande: se ofrece verlo con sus vecinos solamente. */
  canFocus: boolean;
  isFocused: boolean;
  onToggleFocus: (value: boolean) => void;
}

export function MapToolbar(props: MapToolbarProps): React.ReactElement {
  const { t } = useTranslation();
  return (
    <div className="cg-maptools">
      <label className="cg-search">
        <Icon name="search" size={16} />
        <input
          type="search"
          className="cp-input"
          value={props.query}
          placeholder={t('UX.EXPLORER_SEARCH_PLACEHOLDER')}
          aria-label={t('UX.EXPLORER_SEARCH_LABEL')}
          onChange={(event) => props.onQuery(event.target.value)}
          data-testid="map-search"
        />
      </label>
      {props.query.trim() ? (
        <span className="cg-muted" role="status">{t('UX.EXPLORER_SEARCH_COUNT', { count: props.matches })}</span>
      ) : null}
      <label className="cg-threshold">
        <span>{t('UX.EXPLORER_THRESHOLD_LABEL')}</span>
        <select
          className="cp-select"
          value={props.threshold}
          onChange={(event) => props.onThreshold(Number(event.target.value))}
          data-testid="map-threshold"
        >
          {IMPORT_THRESHOLDS.map((value) => (
            <option key={value} value={value}>
              {value === 0 ? t('UX.EXPLORER_THRESHOLD_ALL') : t('UX.EXPLORER_THRESHOLD_MIN', { count: value })}
            </option>
          ))}
        </select>
      </label>
      {props.hiddenEdges > 0 ? (
        <span className="cg-muted">{t('UX.EXPLORER_THRESHOLD_HIDDEN', { count: props.hiddenEdges })}</span>
      ) : null}
      {props.canFocus || props.isFocused ? (
        <label className="cg-filter" title={t('UX.EXPLORER_FOCUS_HINT')}>
          <input
            type="checkbox"
            checked={props.isFocused}
            onChange={(event) => props.onToggleFocus(event.target.checked)}
            data-testid="map-focus"
          />
          {t('UX.EXPLORER_FOCUS_ON')}
        </label>
      ) : null}
    </div>
  );
}
