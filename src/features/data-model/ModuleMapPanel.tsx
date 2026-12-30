/** DUMB — junto al mapa de módulos: a quién llega y de quién llega lo elegido (uno o varios módulos), con lo que cuenta cada señal. */
import { useTranslation } from 'react-i18next';
import type { MapLink, MapNode } from '@/utils/datamodelMap';
import { SIGNALS } from '@/utils/datamodelSignals';

interface ModuleMapPanelProps {
  selection: readonly MapNode[];
  nodeName: (node: MapNode) => string;
  nodes: ReadonlyMap<string, MapNode>;
  links: readonly MapLink[];
  /** Cambia la selección a solo ese módulo. */
  onSelect: (id: string) => void;
  onClear: () => void;
  /** Abre lo que hay detrás de la flecha entre dos módulos (origen, destino). */
  onOpenLink: (source: string, target: string) => void;
  activeLink: string | null;
}

type Tone = 'in' | 'out' | 'between';

export function ModuleMapPanel({ selection, nodeName, nodes, links, onSelect, onClear, onOpenLink, activeLink }: ModuleMapPanelProps): React.ReactElement {
  const { t } = useTranslation();
  const chosen = new Set(selection.map((node) => node.id));
  const isMulti = selection.length > 1;
  const out = links.filter((link) => chosen.has(link.source) && !chosen.has(link.target));
  const incoming = links.filter((link) => chosen.has(link.target) && !chosen.has(link.source));
  const between = links.filter((link) => chosen.has(link.source) && chosen.has(link.target));
  const detail = (link: MapLink): string => SIGNALS.flatMap((signal) => {
    const count = link.counts[signal];
    return count ? [`${t(`UX.MODMAP_SIGNAL_${signal}`)} ${count}`] : [];
  }).join(' · ');
  const nameOf = (id: string): string => { const node = nodes.get(id); return node ? nodeName(node) : id; };
  const group = (title: string, tone: Tone, items: readonly MapLink[]): React.ReactElement | null => (items.length === 0 ? null : (
    <section>
      <h4 className={`cg-side-title cg-side-title--${tone === 'between' ? 'out' : tone}`}>{title}</h4>
      <ul className="cg-side-list">
        {[...items].sort((a, b) => b.weight - a.weight).map((link) => {
          const otherId = tone === 'out' ? link.target : tone === 'in' ? link.source : link.target;
          const ownId = tone === 'out' ? link.source : tone === 'in' ? link.target : link.source;
          const name = tone === 'between' ? `${nameOf(link.source)} → ${nameOf(link.target)}` : nameOf(otherId);
          const sub = isMulti && tone !== 'between' ? `${nameOf(ownId)} · ${detail(link)}` : detail(link);
          return (
            <li key={link.id}>
              <button type="button" className="cg-side-card" aria-pressed={activeLink === link.id} title={t('UX.LINK_OPEN')}
                onClick={() => onOpenLink(link.source, link.target)} onDoubleClick={() => onSelect(otherId)}>
                <span className="cg-side-name">{name}<small className="cg-side-sub">{sub}</small></span>
                <span className="cg-side-count">{link.weight}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  ));
  const [first] = selection;
  return (
    <aside className="cg-side" aria-label={t('UX.FLOW_PANEL_ARIA', { unit: isMulti ? t('UX.FLOW_PANEL_SELECTED', { count: selection.length }) : nameOf(first?.id ?? '') })}
      data-testid="modmap-panel">
      <h3 className="cg-side-unit">{isMulti ? t('UX.FLOW_PANEL_SELECTED', { count: selection.length }) : nameOf(first?.id ?? '')}</h3>
      {isMulti ? (
        <ul className="cg-side-chips">
          {selection.map((node) => <li key={node.id} className="cg-side-chip">{nodeName(node)}</li>)}
        </ul>
      ) : null}
      <p className="cg-side-summary">{t('UX.FLOW_PANEL_SUMMARY', { out: out.length, incoming: incoming.length })}</p>
      {isMulti ? <button type="button" className="cp-btn cp-btn--ghost cg-side-clear" onClick={onClear}>{t('UX.FLOW_PANEL_CLEAR')}</button> : null}
      {group(t('UX.FLOW_PANEL_OUT'), 'out', out)}
      {group(t('UX.FLOW_PANEL_IN'), 'in', incoming)}
      {group(t('UX.FLOW_PANEL_BETWEEN'), 'between', between)}
    </aside>
  );
}
