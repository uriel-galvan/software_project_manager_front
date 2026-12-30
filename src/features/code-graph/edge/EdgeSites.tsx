/** DUMB — «Dónde se importa»: por archivo, cada import con su texto, dónde está escrito y qué símbolos lo usan. */
import { useTranslation } from 'react-i18next';
import type { EdgeDetail, EdgeSite } from '@/types/codeEdgeDetail';

function Site({ file, site }: { file: string; site: EdgeSite }): React.ReactElement {
  const { t } = useTranslation();
  return (
    <li className="cg-site" data-testid="edge-site">
      <div className="cg-site-head">
        <span className="cp-code">{file}:{site.line}</span>
        <span className="cg-muted">
          {site.container ? t('UX.EDGE_SITE_IN', { container: site.container }) : t('UX.EDGE_SITE_MODULE')}
        </span>
        {site.isDeferred ? <span className="cg-chip">{t('UX.EDGE_SITE_DEFERRED')}</span> : null}
      </div>
      <pre className="cg-code" tabIndex={0}>{site.text}</pre>
      {site.uses.length === 0 && site.unresolved.length === 0 ? (
        <p className="cg-muted">{t('UX.EDGE_SITE_NO_USES')}</p>
      ) : (
        <ul className="cg-uses">
          {site.uses.map((use) => (
            <li key={`${use.name}:${use.symbol ?? ''}:${use.line}`} className="cg-muted">
              <span className="cp-code">{use.name}</span>{' · '}
              {use.symbol
                ? t('UX.EDGE_SITE_USED_BY', { symbol: use.symbol, line: use.line, count: use.count })
                : t('UX.EDGE_SITE_USED_MODULE', { line: use.line, count: use.count })}
            </li>
          ))}
          {site.usesOmitted > 0 ? <li className="cg-muted">{t('UX.EDGE_SITE_USES_MORE', { count: site.usesOmitted })}</li> : null}
        </ul>
      )}
      {site.unresolved.length > 0 ? (
        <p className="cg-notice" role="note">{t('UX.EDGE_SITE_UNRESOLVED', { names: site.unresolved.join(', ') })}</p>
      ) : null}
    </li>
  );
}

export function EdgeSites({ detail }: { detail: EdgeDetail }): React.ReactElement {
  const { t } = useTranslation();
  const { files, sitesTotal, sitesOmitted } = detail.detail;
  const shown = sitesTotal - sitesOmitted;
  return (
    <section className="cp-card cg-panel" aria-label={t('UX.EDGE_SITES_TITLE')} data-testid="edge-sites">
      <h3>{t('UX.EDGE_SITES_TITLE')}</h3>
      {sitesOmitted > 0 ? (
        <p className="cg-notice" role="note" data-testid="edge-sites-omitted">
          {t('UX.EDGE_SITES_OMITTED', { shown, total: sitesTotal, count: sitesOmitted })}
        </p>
      ) : null}
      {files.map((file) => (
        <details key={file.file} open={files.length <= 3}>
          <summary className="cp-code">{file.file} <span className="cg-muted">({file.imports.length})</span></summary>
          <ul className="cg-sites">
            {file.imports.map((site) => <Site key={`${file.file}:${site.line}:${site.names.join(',')}`} file={file.file} site={site} />)}
          </ul>
        </details>
      ))}
    </section>
  );
}
