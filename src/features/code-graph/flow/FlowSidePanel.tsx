/** DUMB — junto al mapa: a qué módulos llega y de cuáles llega el módulo elegido, con su número de importaciones. */
import { useTranslation } from 'react-i18next';
import type { FlowEdgeSpec } from './flowModel';

interface FlowSidePanelProps {
  unit: string;
  edges: readonly FlowEdgeSpec[];
  onSelectUnit: (unit: string) => void;
}

function Group({ title, tone, items, onSelectUnit }: {
  title: string; tone: 'in' | 'out'; items: Array<{ name: string; edge: FlowEdgeSpec }>;
} & Pick<FlowSidePanelProps, 'onSelectUnit'>): React.ReactElement | null {
  if (items.length === 0) return null;
  return (
    <section>
      <h4 className={`cg-side-title cg-side-title--${tone}`}>{title}</h4>
      <ul className="cg-side-list">
        {items.map(({ name, edge }) => (
          <li key={edge.id}>
            <button type="button" className="cg-side-card" title={name}
              onClick={() => onSelectUnit(name)}>
              <span className="cg-side-name">{name.split('.').slice(-1)[0] ?? name}</span>
              <span className="cg-side-count">{edge.imports}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function FlowSidePanel({ unit, edges, onSelectUnit }: FlowSidePanelProps): React.ReactElement {
  const { t } = useTranslation();
  const out = edges.filter((edge) => edge.source === unit).map((edge) => ({ name: edge.target, edge }));
  const incoming = edges.filter((edge) => edge.target === unit).map((edge) => ({ name: edge.source, edge }));
  const byWeight = (a: { edge: FlowEdgeSpec }, b: { edge: FlowEdgeSpec }): number => b.edge.imports - a.edge.imports;
  return (
    <aside className="cg-side" aria-label={t('UX.FLOW_PANEL_ARIA', { unit })} data-testid="flow-side-panel">
      <h3 className="cg-side-unit" title={unit}>{unit.split('.').slice(-1)[0] ?? unit}</h3>
      <p className="cg-side-summary">{t('UX.FLOW_PANEL_SUMMARY', { out: out.length, incoming: incoming.length })}</p>
      <Group title={t('UX.FLOW_PANEL_OUT')} tone="out" items={[...out].sort(byWeight)} onSelectUnit={onSelectUnit} />
      <Group title={t('UX.FLOW_PANEL_IN')} tone="in" items={[...incoming].sort(byWeight)} onSelectUnit={onSelectUnit} />
    </aside>
  );
}
