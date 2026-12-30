/** DUMB — el nombre del módulo, su papel y lo que contiene (clases, funciones, métodos, endpoints, archivos, líneas). */
import { useTranslation } from 'react-i18next';
import type { ModuleInfo } from '@/types/codeModule';
import { exactNumber } from '@/utils/format';

export function ModuleHeader({ info, unit }: { info: ModuleInfo; unit: string }): React.ReactElement {
  const { t } = useTranslation();
  const stats: ReadonlyArray<[string, number | null]> = [
    ['UX.MOD_STAT_CLASSES', info.classes], ['UX.MOD_STAT_FUNCTIONS', info.functions],
    ['UX.MOD_STAT_METHODS', info.methods], ['UX.MOD_STAT_ENDPOINTS', info.endpoints],
    ['UX.MOD_STAT_FILES', info.files], ['UX.MOD_STAT_LINES', info.lines],
  ];
  return (
    <header className="cg-mod-head" data-testid="module-header">
      <div className="cg-mod-title">
        <h2 className="cp-code">{unit}</h2>
        {info.role ? <span className={`cg-chip cg-chip--role-${info.role}`}>{t(`CODEGRAPH.ROLE.${info.role}`)}</span> : null}
      </div>
      <ul className="cg-stats">
        {stats.map(([key, value]) => (
          <li key={key} className="cg-stat" title={value === null ? t('UX.MOD_STAT_UNKNOWN') : undefined}>
            <strong>{value === null ? '—' : exactNumber(value)}</strong>
            <span>{t(key)}</span>
          </li>
        ))}
      </ul>
    </header>
  );
}
