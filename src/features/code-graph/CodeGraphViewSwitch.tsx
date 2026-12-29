/**
 * DUMB — elige cómo ver las dependencias (diagrama, matriz o grupos de módulos muy unidos), si ver solo el negocio (grafo con papeles) y si separar
 * los subpaquetes de cada app (grafo v4).
 */
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/common/Icon';

export type CodeGraphView = 'diagram' | 'matrix' | 'groups';

interface CodeGraphViewSwitchProps {
  view: CodeGraphView;
  onChange: (view: CodeGraphView) => void;
  /** El grafo trae papeles (v2): se ofrece ocultar infraestructura y herramientas. */
  canFilterDomain: boolean;
  isDomainOnly: boolean;
  onToggleDomainOnly: (value: boolean) => void;
  /** El grafo trae subpaquetes (v4): se ofrece verlos por separado. */
  canSplitSubpackages: boolean;
  isSplit: boolean;
  onToggleSplit: (value: boolean) => void;
}

export function CodeGraphViewSwitch({
  view, onChange, canFilterDomain, isDomainOnly, onToggleDomainOnly, canSplitSubpackages, isSplit, onToggleSplit,
}: CodeGraphViewSwitchProps): React.ReactElement {
  const { t } = useTranslation();
  const option = (value: CodeGraphView, icon: string, label: string): React.ReactElement => (
    <button
      type="button"
      className={`cg-switch-option${view === value ? ' is-active' : ''}`}
      aria-pressed={view === value}
      onClick={() => onChange(value)}
      data-testid={`code-view-${value}`}
    >
      <Icon name={icon} size={16} />
      {label}
    </button>
  );

  return (
    <div className="cg-toolbar">
      <div className="cg-switch" role="group" aria-label={t('CODEGRAPH.VIEW.LABEL')}>
        {option('diagram', 'account_tree', t('CODEGRAPH.VIEW.DIAGRAM'))}
        {option('matrix', 'grid_on', t('CODEGRAPH.VIEW.MATRIX'))}
        {option('groups', 'hub', t('CODEGRAPH.VIEW.GROUPS'))}
      </div>
      {canFilterDomain && view !== 'groups' ? (
        <label className="cg-filter">
          <input
            type="checkbox"
            checked={isDomainOnly}
            onChange={(event) => onToggleDomainOnly(event.target.checked)}
            data-testid="code-domain-only"
          />
          {t('CODEGRAPH.VIEW.DOMAIN_ONLY')}
        </label>
      ) : null}
      {canSplitSubpackages || isSplit ? (
        <label className="cg-filter">
          <input
            type="checkbox"
            checked={isSplit}
            onChange={(event) => onToggleSplit(event.target.checked)}
            data-testid="code-split-subpackages"
          />
          {t('CODEGRAPH.VIEW.SUBPACKAGES')}
        </label>
      ) : null}
      {isSplit ? (
        <p className="cg-muted" role="note" data-testid="code-split-warning">
          {t(canSplitSubpackages ? 'CODEGRAPH.VIEW.SUBPACKAGES_WARNING' : 'CODEGRAPH.VIEW.NO_SUBPACKAGES')}
        </p>
      ) : null}
    </div>
  );
}
