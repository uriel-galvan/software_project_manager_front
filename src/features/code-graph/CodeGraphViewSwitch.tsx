/** DUMB — elige cómo ver las dependencias (diagrama o matriz) y, si el grafo trae papeles, si ver solo el negocio. */
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/common/Icon';

export type CodeGraphView = 'diagram' | 'matrix';

interface CodeGraphViewSwitchProps {
  view: CodeGraphView;
  onChange: (view: CodeGraphView) => void;
  /** El grafo trae papeles (v2): se ofrece ocultar infraestructura y herramientas. */
  canFilterDomain: boolean;
  isDomainOnly: boolean;
  onToggleDomainOnly: (value: boolean) => void;
}

export function CodeGraphViewSwitch({
  view, onChange, canFilterDomain, isDomainOnly, onToggleDomainOnly,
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
      </div>
      {canFilterDomain ? (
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
    </div>
  );
}
