/** SMART — una consulta de `/graph/links/` y su diagrama. */
import { lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchGraphLinks } from '@/api/registry.api';
import { ApiErrorBanner } from '@/components/common/ApiErrorBanner';
import { useCachedAsync } from '@/hooks/useCachedAsync';
import type { Environment } from '@/types/api';

const LinkDiagram = lazy(() => import('./LinkDiagram'));

interface LinkSectionProps {
  /** Servicio de la ficha: la caché se vence por prefijo `${slug}/`. */
  slug: string;
  environment: Environment;
  windowDays: number;
  title: string;
  source?: string;
  target?: string;
  serviceName: (slug: string) => string;
  onOpenEndpoint: (service: string, endpointId: number) => void;
}

export function LinkSection(props: LinkSectionProps): React.ReactElement {
  const { t } = useTranslation();
  const key = `${props.slug}/${props.environment}/links/${props.source ?? '*'}>${props.target ?? '*'}/${props.windowDays}`;
  const links = useCachedAsync(key, (signal) => fetchGraphLinks(
    props.environment, { source: props.source, target: props.target }, props.windowDays, signal,
  ));

  return (
    <section className="ld-section" aria-label={props.title || undefined}>
      {props.title ? <h3>{props.title}</h3> : null}
      {links.isLoading && !links.data ? <p className="hub-muted" role="status">{t('UX.LINK_LOADING')}</p> : null}
      {links.error ? <ApiErrorBanner error={links.error} /> : null}
      {links.data && links.data.links.length === 0 ? <p className="hub-muted">{t('UX.LINK_EMPTY')}</p> : null}
      {links.data && links.data.links.length > 0 ? (
        <Suspense fallback={<p className="hub-muted" role="status">{t('UX.EXPLORER_LAYOUT_LOADING')}</p>}>
          <LinkDiagram links={links.data.links} ariaLabel={props.title} serviceName={props.serviceName} onOpenEndpoint={props.onOpenEndpoint} />
          {links.data.total > links.data.links.length ? (
            <p className="hub-muted">{t('UX.LINK_TRUNCATED', { shown: links.data.links.length, total: links.data.total })}</p>
          ) : null}
        </Suspense>
      ) : null}
    </section>
  );
}
