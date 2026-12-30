/** DUMB — el camino de vuelta de B a A: si existe, la dependencia está en un ciclo y cortarla exige cortar algo de ese camino. */
import { useTranslation } from 'react-i18next';
import type { EdgeDetail } from '@/types/codeEdgeDetail';

interface EdgeBackPathProps {
  detail: EdgeDetail;
  onOpenEdge: (source: string, target: string) => void;
}

export function EdgeBackPath({ detail, onOpenEdge }: EdgeBackPathProps): React.ReactElement {
  const { t } = useTranslation();
  const { source, target, back } = detail;
  return (
    <section className="cp-card cg-panel" aria-label={t('UX.EDGE_BACK_TITLE')} data-testid="edge-back-path">
      <h3>{t('UX.EDGE_BACK_TITLE')}</h3>
      {!back.exists ? (
        <p className="cg-muted">{t('UX.EDGE_BACK_NONE', { source, target })}</p>
      ) : (
        <>
          <p className="cg-muted">{t('UX.EDGE_BACK_HELP')}</p>
          {back.direct ? (
            <p>
              {back.direct.imports === null
                ? t('UX.EDGE_BACK_DIRECT_UNKNOWN', { source, target })
                : t('UX.EDGE_BACK_DIRECT', { source, target, count: back.direct.imports })}
            </p>
          ) : (
            <p>{t('UX.EDGE_BACK_PATH', { source, target, count: back.hops.length })}</p>
          )}
          <ol className="cg-path">
            {back.hops.map((hop) => (
              <li key={`${hop.source}>${hop.target}`}>
                <button type="button" className="cg-link cp-code" onClick={() => onOpenEdge(hop.source, hop.target)}
                  title={t('UX.EXPLORER_NEIGHBOUR_DETAIL_ARIA', { source: hop.source, target: hop.target })}>
                  {hop.source} → {hop.target}
                </button>
                {hop.imports !== null ? <span className="cg-chip">{hop.imports}</span> : null}
              </li>
            ))}
          </ol>
          {back.direct ? (
            <BackSites direct={back.direct} source={source} target={target} onOpenEdge={onOpenEdge} />
          ) : null}
        </>
      )}
    </section>
  );
}

interface BackSitesProps {
  direct: NonNullable<EdgeDetail['back']['direct']>;
  source: string;
  target: string;
  onOpenEdge: (source: string, target: string) => void;
}

function BackSites({ direct, source, target, onOpenEdge }: BackSitesProps): React.ReactElement {
  const { t } = useTranslation();
  const lines = direct.detail.files.flatMap((file) => file.imports.map((site) => `${file.file}:${site.line}`));
  const shown = lines.length > 0 ? lines : direct.samples;
  return (
    <>
      {shown.length > 0 ? <ul className="cg-samples cp-code">{shown.slice(0, 8).map((line) => <li key={line}>{line}</li>)}</ul> : null}
      <button type="button" className="cp-btn cp-btn--ghost" onClick={() => onOpenEdge(target, source)}>
        {t('UX.EDGE_BACK_OPEN', { source: target, target: source })}
      </button>
    </>
  );
}
