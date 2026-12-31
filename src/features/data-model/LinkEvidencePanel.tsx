/**
 * SMART — qué hay detrás de una flecha del mapa: las claves foráneas (datos), los endpoints que alcanzan modelos del otro
 * módulo (uso) y las llamadas HTTP observadas (servicios). Cada endpoint abre su flujo en el Explorador, que sale de
 * analizar el código sin ejecutarlo. Todo es lo que el hub ya sabe: nada se adivina.
 */
import { useTranslation } from 'react-i18next';
import { fetchLinkEvidence } from '@/api/datamodel.api';
import { ErrorState } from '@/components/common/ErrorState';
import { Skeleton } from '@/components/common/Skeleton';
import { routeToHash } from '@/hooks/useHashRoute';
import { useCachedAsync } from '@/hooks/useCachedAsync';
import type { Environment } from '@/types/api';

interface LinkEvidencePanelProps {
  slug: string;
  environment: Environment;
  source: string;
  target: string;
  sourceName: string;
  targetName: string;
  onClose: () => void;
}

export function LinkEvidencePanel(props: LinkEvidencePanelProps): React.ReactElement {
  const { t } = useTranslation();
  const { slug, environment, source, target } = props;
  const request = useCachedAsync(`${slug}/${environment}/link/${source}>${target}`, (signal) => fetchLinkEvidence(slug, source, target, { environment }, signal));
  const flowHref = (method: string, path: string): string => `#${routeToHash({
    screen: 'service', env: environment, slug,
    search: new URLSearchParams({ tab: 'architecture', screen: 'flows', op: `${method} ${path}` }).toString(),
  })}`;
  const data = request.data;
  return (
    <section className="cp-card dm-panel dm-evidence" aria-label={t('UX.LINK_TITLE', { source: props.sourceName, target: props.targetName })}
      data-testid="link-evidence">
      <div className="dm-heading">
        <h3>{t('UX.LINK_TITLE', { source: props.sourceName, target: props.targetName })}</h3>
        <button type="button" className="cp-btn cp-btn--ghost" onClick={props.onClose}>{t('UX.LINK_CLOSE')}</button>
      </div>
      <p className="dm-muted">{t('UX.LINK_NOTE')}</p>
      {request.error ? <ErrorState error={request.error} onRetry={request.reload} /> : data === null ? <Skeleton height={120} /> : (
        <>
          <h4>{t('UX.LINK_DATA', { count: data.datos.length })}</h4>
          {data.datos.length === 0 ? <p className="dm-muted">{t('UX.LINK_NONE')}</p> : (
            <ul className="dm-link-list">
              {data.datos.map((row) => (
                <li key={`${row.source_model}.${row.field}`}>
                  <span className="cp-code">{row.source_model}.{row.field}</span> → <span className="cp-code">{row.target_model}</span>
                  {row.on_delete ? <small className="dm-muted"> · {row.on_delete}</small> : null}
                </li>
              ))}
            </ul>
          )}
          <h4>{t('UX.LINK_USAGE', { count: data.uso.length })}</h4>
          {data.uso.length === 0 ? <p className="dm-muted">{t('UX.LINK_NONE')}</p> : (
            <ul className="dm-link-list">
              {data.uso.map((row) => (
                <li key={`${row.method} ${row.path}`}>
                  <a className="cp-code" href={flowHref(row.method, row.path)} title={t('UX.LINK_OPEN_FLOW')}>{row.method} {row.path}</a>
                  <small className="dm-muted"> · {t(`UX.LINK_ACCESS_${row.access}`, { defaultValue: row.access })} · {row.models.join(', ')}</small>
                </li>
              ))}
            </ul>
          )}
          <h4>{t('UX.LINK_SERVICES', { count: data.servicios.length })}</h4>
          {data.servicios.length === 0 ? <p className="dm-muted">{t('UX.LINK_NONE')}</p> : (
            <ul className="dm-link-list">
              {data.servicios.map((row) => (
                <li key={`${row.operation}|${row.target_service}|${row.method} ${row.path}`}>
                  {row.operation.includes(' ')
                    ? <a className="cp-code" href={flowHref(...(row.operation.split(' ', 2) as [string, string]))} title={t('UX.LINK_OPEN_FLOW')}>{row.operation}</a>
                    : <span className="cp-code">{row.operation}</span>}
                  {' → '}<span className="cp-code">{row.target_service !== slug ? `${row.target_service}: ` : ''}{row.method} {row.path}</span>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}
