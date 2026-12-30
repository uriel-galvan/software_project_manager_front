/** DUMB — las cuatro cifras de arriba del mapa: módulos, dependencias, ciclos y cuánto código hay. */
import { useTranslation } from 'react-i18next';
import type { CodeGraph } from '@/types/codegraph';
import { codeTotals, modulesInCycles, type GraphTotals } from '@/utils/codeGraph';
import { exactNumber } from '@/utils/format';

interface CodeKpisProps {
  graph: CodeGraph;
  totals: GraphTotals;
}

interface Kpi {
  key: string;
  label: string;
  value: string;
  sub: string;
  isWarning?: boolean;
}

export function CodeKpis({ graph, totals }: CodeKpisProps): React.ReactElement {
  const { t } = useTranslation();
  const code = codeTotals(graph);
  const kpis: Kpi[] = [
    {
      key: 'units', label: t('UX.EXPLORER_KPI_UNITS'), value: exactNumber(totals.units),
      sub: t('UX.EXPLORER_KPI_UNITS_SUB', { count: totals.isolated }),
    },
    {
      key: 'edges', label: t('UX.EXPLORER_KPI_EDGES'), value: exactNumber(totals.edges),
      sub: t('UX.EXPLORER_KPI_EDGES_SUB', { count: totals.imports }),
    },
    {
      key: 'cycles', label: t('UX.EXPLORER_KPI_CYCLES'), value: exactNumber(graph.cycles.length),
      sub: graph.cycles.length === 0
        ? t('UX.EXPLORER_KPI_CYCLES_NONE') : t('UX.EXPLORER_KPI_CYCLES_SUB', { count: modulesInCycles(graph) }),
      isWarning: graph.cycles.length > 0,
    },
    {
      key: 'code', label: t('UX.EXPLORER_KPI_CODE'), value: code ? exactNumber(code.functions + code.methods) : '—',
      sub: code
        ? t('UX.EXPLORER_KPI_CODE_SUB', {
          endpoints: exactNumber(code.endpoints), functions: exactNumber(code.functions + code.methods),
          classes: exactNumber(code.classes),
        })
        : t('UX.EXPLORER_KPI_CODE_UNKNOWN'),
    },
  ];
  return (
    <ul className="cg-kpis" aria-label={t('UX.EXPLORER_KPI_ARIA')} data-testid="code-kpis">
      {kpis.map((kpi) => (
        <li key={kpi.key} className={`cg-kpi${kpi.isWarning ? ' cg-kpi--warning' : ''}`} data-testid={`kpi-${kpi.key}`}>
          <span className="cg-kpi-label">{kpi.label}</span>
          <strong className="cg-kpi-value">{kpi.value}</strong>
          <span className="cg-kpi-sub">{kpi.sub}</span>
        </li>
      ))}
    </ul>
  );
}
