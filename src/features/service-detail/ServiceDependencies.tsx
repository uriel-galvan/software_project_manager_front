/** DUMB — «Dependencias»: quién usa el servicio y a quién usa él, como diagrama «Lo usan → Servicio → Usa». */
import { lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { useRouteQuery } from '@/hooks/useRouteQuery';
import type { Environment } from '@/types/api';
import type { ServiceDependency } from '@/types/ui';
import { LinkPanel } from './links/LinkPanel';
import { selectionFromParam, selectionToParam } from './links/linkSelection';

const WINDOW_OPTIONS: readonly number[] = [7, 30, 90];
// React Flow pesa: solo se baja al abrir esta pestaña.
const ServiceFlow = lazy(() => import('./ServiceFlow'));

interface ServiceDependenciesProps {
  slug: string;
  name: string;
  incoming: ServiceDependency[];
  outgoing: ServiceDependency[];
  windowDays: number;
  onChangeWindow: (days: number) => void;
  serviceName: (slug: string) => string;
  environment: Environment;
  onOpenService: (slug: string) => void;
  onOpenEndpoint: (service: string, endpointId: number) => void;
}

export function ServiceDependencies(props: ServiceDependenciesProps): React.ReactElement {
  const { t } = useTranslation();
  // Lo tocado en el diagrama vive en la URL (`?link=`): se puede compartir y Atrás no lo pierde.
  const [query, patch] = useRouteQuery();
  const selection = selectionFromParam(query.get('link'));
  return (
    <div className="svc-body">
      <div className="svc-window">
        <div className="svc-deps-title">
          <h2>{t('UX.SVC_DEPS_TITLE', { name: props.name })}</h2>
          <p className="hub-muted">{t('UX.SVC_DEPS_INTRO')}</p>
        </div>
        <div className="svc-window-control">
          <span>{t('UX.SVC_PERIOD')}</span>
          <div className="cp-seg">
            {WINDOW_OPTIONS.map((days) => (
              <button key={days} type="button" aria-pressed={props.windowDays === days} onClick={() => props.onChangeWindow(days)}>
                {t('COMMON.DAYS_SHORT', { count: days })}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="cp-card svc-flow-card">
        <Suspense fallback={<p className="hub-muted" role="status">{t('UX.EXPLORER_LAYOUT_LOADING')}</p>}>
          <ServiceFlow
            slug={props.slug} name={props.name} incoming={props.incoming} outgoing={props.outgoing}
            windowDays={props.windowDays} serviceName={props.serviceName}
            onSelect={(next) => patch({ link: selectionToParam(next) })}
          />
        </Suspense>
      </div>
      {selection ? (
        <LinkPanel
          slug={props.slug} name={props.name} environment={props.environment} windowDays={props.windowDays}
          selection={selection} serviceName={props.serviceName}
          onOpenEndpoint={props.onOpenEndpoint} onOpenService={props.onOpenService}
          onClose={() => patch({ link: undefined })}
        />
      ) : <p className="hub-muted">{t('UX.LINK_CLICK_HINT')}</p>}
      <p className="hub-muted">{t('SERVICE.DEPS_FOOTNOTE')}</p>
    </div>
  );
}
