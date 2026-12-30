/** DUMB — «Dependencias»: quién usa el servicio y a quién usa él, como diagrama «Lo usan → Servicio → Usa». */
import { lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import type { ServiceDependency } from '@/types/ui';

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
  onOpenService: (slug: string) => void;
}

export function ServiceDependencies(props: ServiceDependenciesProps): React.ReactElement {
  const { t } = useTranslation();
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
            windowDays={props.windowDays} serviceName={props.serviceName} onOpenService={props.onOpenService}
          />
        </Suspense>
      </div>
      <p className="hub-muted">{t('SERVICE.DEPS_FOOTNOTE')}</p>
    </div>
  );
}
