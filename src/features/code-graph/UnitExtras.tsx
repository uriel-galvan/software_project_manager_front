/**
 * DUMB — lo que se muda con un módulo aunque no sea dependencia (grafo v4): a qué base lo mandan los routers, qué
 * variables de entorno lee y qué importan sus pruebas de otros módulos. Un grafo anterior no los trae: no se muestra.
 */
import { useTranslation } from 'react-i18next';
import type { CodeUnit } from '@/types/codegraph';

interface UnitExtrasProps {
  unit: CodeUnit;
}

export function UnitExtras({ unit }: UnitExtrasProps): React.ReactElement | null {
  const { t } = useTranslation();
  const tested = Object.entries(unit.testImports ?? {});
  const rows: ReadonlyArray<[string, string[]]> = [
    ['CODEGRAPH.UNIT.DATABASES', unit.databases ?? []],
    ['CODEGRAPH.UNIT.ENV', unit.env ?? []],
    ['CODEGRAPH.UNIT.TEST_IMPORTS', tested.map(([target, count]) => `${target} × ${count}`)],
  ];
  const shown = rows.filter(([, values]) => values.length > 0);
  if (shown.length === 0) {
    return null;
  }
  return (
    <div className="cg-unit-extras" data-testid="code-unit-extras">
      {shown.map(([key, values]) => (
        <details key={key}>
          <summary className="cg-muted">{t(key, { count: values.length })}</summary>
          <ul className="cg-samples cp-code">
            {values.map((value) => <li key={value}>{value}</li>)}
          </ul>
        </details>
      ))}
    </div>
  );
}
