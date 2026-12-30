/** DUMB — «Dónde se usa»: una tarjeta por archivo con cada import y sus usos; filtra por el nombre elegido a la izquierda. */
import { useTranslation } from 'react-i18next';
import type { EdgeDetail } from '@/types/codeEdgeDetail';
import { EdgeSiteBlock } from './EdgeSiteBlock';
import { siteMatches, splitPath } from './edgeModel';

interface EdgeSitesProps {
  detail: EdgeDetail;
  symbol: string | null;
  onCopyPath: (path: string) => void;
}

export function EdgeSites({ detail, symbol, onCopyPath }: EdgeSitesProps): React.ReactElement {
  const { t } = useTranslation();
  const { files, sitesTotal, sitesOmitted } = detail.detail;
  const shown = sitesTotal - sitesOmitted;
  const visible = files
    .map((file) => ({ file: file.file, imports: file.imports.filter((site) => siteMatches(site, symbol)) }))
    .filter((file) => file.imports.length > 0);
  return (
    <section className="cg-ewhere" aria-label={t('UX.EDGE_WHERE')} data-testid="edge-sites">
      <h3>{t('UX.EDGE_WHERE')}</h3>
      {sitesOmitted > 0 ? (
        <p className="cg-notice" role="note" data-testid="edge-sites-omitted">
          {t('UX.EDGE_SITES_OMITTED', { shown, total: sitesTotal, count: sitesOmitted })}
        </p>
      ) : null}
      {visible.length === 0 ? <p className="cg-muted">{t('UX.EDGE_WHERE_EMPTY')}</p> : null}
      {visible.map((file) => {
        const { name, dir } = splitPath(file.file);
        return (
          <article key={file.file} className="cg-efile">
            <header className="cg-efile-head">
              <span className="cp-code cg-efile-name">{name}</span>
              <span className="cg-muted cg-efile-dir">{dir}</span>
            </header>
            {file.imports.map((site) => (
              <EdgeSiteBlock key={`${file.file}:${site.line}:${site.names.join(',')}`} file={file.file} site={site}
                symbol={symbol} onCopyPath={onCopyPath} />
            ))}
          </article>
        );
      })}
    </section>
  );
}
