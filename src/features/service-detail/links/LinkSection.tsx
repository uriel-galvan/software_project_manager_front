/** SMART — una consulta de `/graph/links/` y su diagrama. */
import { lazy, Suspense, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchGraphLinks } from '@/api/registry.api';
import { ApiErrorBanner } from '@/components/common/ApiErrorBanner';
import { useCachedAsync } from '@/hooks/useCachedAsync';
import type { Environment } from '@/types/api';

import { EndpointPeek } from './EndpointPeek';

const LinkDiagram = lazy(() => import('./LinkDiagram'));

interface LinkSectionProps {
  /** Servicio de la ficha: la caché se vence por prefijo `${slug}/`. */
  slug: string;
  environment: Environment;
  windowDays: number;
  title: string;
  source?: string;
  target?: string;
  /** Grafo general: junta lo que entra y lo que sale del servicio (pide los dos sentidos). */
  isGeneral?: boolean;
  serviceName: (slug: string) => string;
  onOpenEndpoint: (service: string, endpointId: number) => void;
}

export function LinkSection(props: LinkSectionProps): React.ReactElement {
  const { t } = useTranslation();
  const [peek, setPeek] = useState<{ service: string; id: number } | null>(null);
  const base = `${props.slug}/${props.environment}/links`;
  const direct = useCachedAsync(`${base}/${props.isGeneral ? '*' : (props.source ?? '*')}>${props.isGeneral ? props.slug : (props.target ?? '*')}/${props.windowDays}`,
    (signal) => fetchGraphLinks(props.environment,
      props.isGeneral ? { target: props.slug } : { source: props.source, target: props.target }, props.windowDays, signal));
  const outgoing = useCachedAsync(props.isGeneral ? `${base}/${props.slug}>*/${props.windowDays}` : `${base}/none`,
    (signal) => props.isGeneral
      ? fetchGraphLinks(props.environment, { source: props.slug }, props.windowDays, signal)
      : Promise.resolve(null));
  const links = {
    isLoading: direct.isLoading || outgoing.isLoading,
    error: direct.error ?? outgoing.error,
    data: direct.data
      ? { links: [...direct.data.links, ...(outgoing.data?.links ?? [])], total: direct.data.total + (outgoing.data?.total ?? 0) }
      : null,
  };

  return (
    <section className="ld-section" aria-label={props.title || undefined}>
      {props.title ? <h3>{props.title}</h3> : null}
      {links.isLoading && !links.data ? <p className="hub-muted" role="status">{t('UX.LINK_LOADING')}</p> : null}
      {links.error ? <ApiErrorBanner error={links.error} /> : null}
      {links.data && links.data.links.length === 0 ? <p className="hub-muted">{t('UX.LINK_EMPTY')}</p> : null}
      {links.data && links.data.links.length > 0 ? (
        <Suspense fallback={<p className="hub-muted" role="status">{t('UX.EXPLORER_LAYOUT_LOADING')}</p>}>
          <LinkDiagram links={links.data.links} {...(props.isGeneral ? { centerSlug: props.slug } : {})} ariaLabel={props.title} serviceName={props.serviceName} onOpenEndpoint={(service, id) => setPeek({ service, id })}>
            {peek ? (
              <EndpointPeek service={peek.service} serviceName={props.serviceName(peek.service)} endpointId={peek.id}
                onOpen={() => props.onOpenEndpoint(peek.service, peek.id)} onClose={() => setPeek(null)} />
            ) : null}
          </LinkDiagram>
          {links.data.total > links.data.links.length ? (
            <p className="hub-muted">{t('UX.LINK_TRUNCATED', { shown: links.data.links.length, total: links.data.total })}</p>
          ) : null}
        </Suspense>
      ) : null}
    </section>
  );
}
