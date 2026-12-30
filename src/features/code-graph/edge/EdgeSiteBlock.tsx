/** DUMB — un import: su texto en un bloque oscuro (con número de línea y «Copiar ruta») y debajo quién usa lo que trae. */
import { Fragment } from 'react';
import { useTranslation } from 'react-i18next';
import type { EdgeSite } from '@/types/codeEdgeDetail';
import { highlightName, splitPath, tokenizeLine, visibleUses } from './edgeModel';

interface EdgeSiteBlockProps {
  file: string;
  site: EdgeSite;
  symbol: string | null;
  onCopyPath: (path: string) => void;
}

export function EdgeSiteBlock({ file, site, symbol, onCopyPath }: EdgeSiteBlockProps): React.ReactElement {
  const { t } = useTranslation();
  const names = new Set(site.names);
  const uses = visibleUses(site, symbol);
  return (
    <div className="cg-esite" data-testid="edge-site">
      <div className="cg-ecode">
        <pre tabIndex={0}>
          {site.text.split('\n').map((line, index) => (
            <span key={index} className="cg-ecode-line">
              <span className="cg-ecode-no" aria-hidden="true">{site.line + index}</span>
              {tokenizeLine(line, names).map((token, at) => <span key={at} className={`cg-tok-${token.kind}`}>{token.text}</span>)}
            </span>
          ))}
        </pre>
        <button type="button" className="cg-ecode-copy" onClick={() => onCopyPath(`${file}:${site.line}`)}>{t('UX.EDGE_COPY_PATH')}</button>
      </div>
      {site.isDeferred || site.container ? (
        <p className="cg-muted cg-esite-meta">
          {site.container ? t('UX.EDGE_SITE_IN', { container: site.container }) : t('UX.EDGE_SITE_MODULE')}
          {site.isDeferred ? <span className="cg-chip">{t('UX.EDGE_SITE_DEFERRED')}</span> : null}
        </p>
      ) : null}
      {uses.length === 0 && site.unresolved.length === 0 ? (
        <p className="cg-muted cg-esite-meta">{t('UX.EDGE_SITE_NO_USES')}</p>
      ) : (
        <table className="cg-etable" aria-label={t('UX.EDGE_USES_ARIA')}>
          <tbody>
            {uses.map((use) => (
              <Fragment key={`${use.name}:${use.symbol ?? ''}:${use.line}`}>
                <tr className={use.text ? 'has-code' : undefined}>
                  <td className="cp-code">{use.symbol ?? t('UX.EDGE_USE_MODULE')}</td>
                  <td className="cg-muted">{use.name}</td>
                  <td>
                    <button type="button" className="cp-code cg-euse-where" title={t('UX.EDGE_COPY_PATH')}
                      onClick={() => onCopyPath(`${file}:${use.line}`)}>
                      {splitPath(file).name}:{use.line}
                    </button>
                  </td>
                  <td className="cg-etable-count">{use.count}×</td>
                </tr>
                {use.text ? (
                  <tr className="cg-euse-code-row">
                    <td colSpan={4}>
                      <code className="cg-euse-code">
                        <span className="cg-euse-no" aria-hidden="true">{use.line}</span>
                        {highlightName(use.text, use.name).map((part, at) => (part.isName ? <mark key={at}>{part.text}</mark> : part.text))}
                      </code>
                    </td>
                  </tr>
                ) : null}
              </Fragment>
            ))}
          </tbody>
        </table>
      )}
      {site.usesOmitted > 0 && symbol === null ? <p className="cg-muted cg-esite-meta">{t('UX.EDGE_SITE_USES_MORE', { count: site.usesOmitted })}</p> : null}
      {site.unresolved.length > 0 ? (
        <p className="cg-notice" role="note">{t('UX.EDGE_SITE_UNRESOLVED', { names: site.unresolved.join(', ') })}</p>
      ) : null}
    </div>
  );
}
