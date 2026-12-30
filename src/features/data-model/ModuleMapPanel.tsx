/** DUMB — junto al mapa de módulos: a quién llega y de quién llega el módulo elegido, con lo que cuenta cada señal. */
import { useTranslation } from 'react-i18next';
import type { MapLink, MapNode } from '@/utils/datamodelMap';
import { SIGNALS } from '@/utils/datamodelSignals';

interface ModuleMapPanelProps {
  node: MapNode;
  nodeName: (node: MapNode) => string;
  nodes: ReadonlyMap<string, MapNode>;
  links: readonly MapLink[];
  onSelect: (id: string) => void;
  /** Abre lo que hay detrás de la flecha entre el módulo elegido y el vecino (origen, destino). */
  onOpenLink: (source: string, target: string) => void;
  activeLink: string | null;
}

export function ModuleMapPanel({ node, nodeName, nodes, links, onSelect, onOpenLink, activeLink }: ModuleMapPanelProps): React.ReactElement {
  const { t } = useTranslation();
  const out = links.filter((link) => link.source === node.id);
  const incoming = links.filter((link) => link.target === node.id);
  const detail = (link: MapLink): string => SIGNALS.flatMap((signal) => {
    const count = link.counts[signal];
    return count ? [`${t(`UX.MODMAP_SIGNAL_${signal}`)} ${count}`] : [];
  }).join(' · ');
  const group = (title: string, tone: 'in' | 'out', items: readonly MapLink[]): React.ReactElement | null => (items.length === 0 ? null : (
    <section>
      <h4 className={`cg-side-title cg-side-title--${tone}`}>{title}</h4>
      <ul className="cg-side-list">
        {[...items].sort((a, b) => b.weight - a.weight).map((link) => {
          const other = nodes.get(tone === 'out' ? link.target : link.source);
          return other ? (
            <li key={link.id}>
              <button type="button" className="cg-side-card" aria-pressed={activeLink === link.id} title={t('UX.LINK_OPEN')}
                onClick={() => onOpenLink(link.source, link.target)} onDoubleClick={() => onSelect(other.id)}>
                <span className="cg-side-name">{nodeName(other)}<small className="cg-side-sub">{detail(link)}</small></span>
                <span className="cg-side-count">{link.weight}</span>
              </button>
            </li>
          ) : null;
        })}
      </ul>
    </section>
  ));
  return (
    <aside className="cg-side" aria-label={t('UX.FLOW_PANEL_ARIA', { unit: nodeName(node) })} data-testid="modmap-panel">
      <h3 className="cg-side-unit">{nodeName(node)}</h3>
      <p className="cg-side-summary">{t('UX.FLOW_PANEL_SUMMARY', { out: out.length, incoming: incoming.length })}</p>
      {group(t('UX.FLOW_PANEL_OUT'), 'out', out)}
      {group(t('UX.FLOW_PANEL_IN'), 'in', incoming)}
    </aside>
  );
}
