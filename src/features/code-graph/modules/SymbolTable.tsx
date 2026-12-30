/** DUMB — los símbolos de un módulo en una tabla: nombre, tipo, ubicación, endpoint que lo atiende y cuántos lo llaman. */
import { useTranslation } from 'react-i18next';
import type { ModuleSymbolRow } from '@/types/codeModule';
import { symbolParam } from '@/utils/codeModule';

interface SymbolTableProps {
  rows: readonly ModuleSymbolRow[];
  selected: string | null;
  onOpen: (file: string, qualname: string) => void;
}

export function SymbolTable({ rows, selected, onOpen }: SymbolTableProps): React.ReactElement {
  const { t } = useTranslation();
  return (
    <div className="cg-table-wrap">
      <table className="cp-table cg-symbols-table" aria-label={t('UX.MOD_TABLE_ARIA')} data-testid="symbol-table">
        <thead>
          <tr>
            <th scope="col">{t('UX.MOD_TABLE_NAME')}</th>
            <th scope="col">{t('UX.MOD_TABLE_KIND')}</th>
            <th scope="col">{t('UX.MOD_TABLE_DESC')}</th>
            <th scope="col">{t('UX.MOD_TABLE_LOCATION')}</th>
            <th scope="col" className="cg-num">{t('UX.MOD_TABLE_CALLERS')}</th>
            <th scope="col" className="cg-num">{t('UX.MOD_TABLE_CALLEES')}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const key = symbolParam(row.file, row.qualname);
            return (
              <tr key={key} className={key === selected ? 'is-selected' : undefined}>
                <th scope="row">
                  <button type="button" className="cg-link cp-code" onClick={() => onOpen(row.file, row.qualname)}
                    title={t('UX.MOD_SYM_OPEN', { name: row.qualname })} aria-current={key === selected ? 'true' : undefined}>
                    {row.qualname}
                  </button>
                  {row.exposed.map((endpoint) => (
                    <span key={endpoint} className="cg-chip cg-chip--endpoint" title={t('UX.MOD_ENDPOINT')}>{endpoint}</span>
                  ))}
                </th>
                <td>{t(`UX.MOD_KIND_ONE_${row.kind}`)}</td>
                <td className={row.doc ? undefined : 'cg-muted'}>{row.doc || t('UX.MOD_NO_DESC')}</td>
                <td className="cp-code">{row.file}:{row.line}</td>
                <td className="cg-num">{row.callers}</td>
                <td className="cg-num">{row.callees}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
