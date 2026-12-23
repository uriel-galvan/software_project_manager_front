/** DUMB — elige cómo ver las dependencias: diagrama (por defecto) o matriz. */
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/common/Icon';

export type CodeGraphView = 'diagram' | 'matrix';

interface CodeGraphViewSwitchProps {
  view: CodeGraphView;
  onChange: (view: CodeGraphView) => void;
}

export function CodeGraphViewSwitch({ view, onChange }: CodeGraphViewSwitchProps): React.ReactElement {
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
    <div className="cg-switch" role="group" aria-label={t('CODEGRAPH.VIEW.LABEL')}>
      {option('diagram', 'account_tree', t('CODEGRAPH.VIEW.DIAGRAM'))}
      {option('matrix', 'grid_on', t('CODEGRAPH.VIEW.MATRIX'))}
    </div>
  );
}
