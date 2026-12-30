/** DUMB — las secciones de un módulo (símbolos, dependencias, archivos, nota técnica), como pestañas accesibles. */
import { useTranslation } from 'react-i18next';

export type ModuleTab = 'symbols' | 'deps' | 'files' | 'note';
export const MODULE_TABS: readonly ModuleTab[] = ['symbols', 'deps', 'files', 'note'];

export function parseModuleTab(value: string | null): ModuleTab {
  return MODULE_TABS.find((tab) => tab === value) ?? 'symbols';
}

interface ModuleTabsProps {
  tab: ModuleTab;
  onChange: (tab: ModuleTab) => void;
}

export function ModuleTabs({ tab, onChange }: ModuleTabsProps): React.ReactElement {
  const { t } = useTranslation();
  return (
    <div className="cg-tabs" role="tablist" aria-label={t('UX.MOD_TABS_ARIA')}>
      {MODULE_TABS.map((value) => (
        <button
          key={value}
          type="button"
          role="tab"
          id={`mod-tab-${value}`}
          aria-selected={tab === value}
          aria-controls={`mod-panel-${value}`}
          tabIndex={tab === value ? 0 : -1}
          className={`cg-tab${tab === value ? ' is-active' : ''}`}
          onClick={() => onChange(value)}
          onKeyDown={(event) => {
            const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
            if (!step) return;
            event.preventDefault();
            const next = MODULE_TABS[(MODULE_TABS.indexOf(value) + step + MODULE_TABS.length) % MODULE_TABS.length];
            if (next) onChange(next);
          }}
        >
          {t(`UX.MOD_TAB_${value.toUpperCase()}`)}
        </button>
      ))}
    </div>
  );
}
