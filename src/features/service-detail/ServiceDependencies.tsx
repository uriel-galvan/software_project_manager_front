/** DUMB — «Dependencias»: quién usa el servicio y a quién usa él, como «Lo usan → Servicio → Usa». */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CallVolume } from '@/components/common/CallVolume';
import { Icon } from '@/components/common/Icon';
import { ServiceRef } from '@/components/common/ServiceRef';
import type { ServiceDependency } from '@/types/ui';

const WINDOW_OPTIONS: readonly number[] = [7, 30, 90];
/** Más de esto en una columna se pliega: el diagrama sigue leyéndose de un vistazo. */
const VISIBLE_NODES = 6;

interface DependencyColumnProps {
  title: string;
  emptyText: string;
  dependencies: ServiceDependency[];
  serviceName: (slug: string) => string;
  onOpenService: (slug: string) => void;
}

function DependencyColumn(props: DependencyColumnProps): React.ReactElement {
  const { t } = useTranslation();
  const [showAll, setShowAll] = useState(false);
  const shown = showAll ? props.dependencies : props.dependencies.slice(0, VISIBLE_NODES);
  const hidden = props.dependencies.length - shown.length;
  return (
    <section className="svc-flow-column" aria-label={props.title}>
      <h3>{props.title}</h3>
      {props.dependencies.length === 0 ? (
        <p className="svc-flow-empty">{props.emptyText}</p>
      ) : (
        <ul>
          {shown.map((dependency) => (
            <li key={dependency.slug} className={dependency.stale ? 'svc-flow-node svc-flow-node--stale' : 'svc-flow-node'}>
              <button type="button" onClick={() => props.onOpenService(dependency.slug)}>
                <ServiceRef slug={dependency.slug} name={props.serviceName(dependency.slug)} size={20} />
              </button>
              <span className="svc-flow-meta">
                <CallVolume value={dependency.calls} />
                <span className="hub-muted">{t('SERVICE.TOUCH_OPERATIONS', { count: dependency.operations })}</span>
                {dependency.reliable ? null : <span className="cp-tag svc-flow-warning">{t('SERVICE.NOT_REPORTING_BADGE')}</span>}
                {dependency.stale ? <span className="cp-tag">{t('SERVICE.STALE_BADGE')}</span> : null}
              </span>
            </li>
          ))}
        </ul>
      )}
      {hidden > 0 ? (
        <button type="button" className="hub-link-button" onClick={() => setShowAll(true)}>{t('UX.SVC_FLOW_MORE', { count: hidden })}</button>
      ) : null}
    </section>
  );
}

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
        <p className="hub-muted">{t('UX.SVC_DEPS_INTRO')}</p>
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

      <div className="cp-card svc-flow">
        <DependencyColumn
          title={t('UX.SVC_FLOW_USED_BY')}
          emptyText={t('UX.SVC_FLOW_NOBODY', { days: props.windowDays })}
          dependencies={props.incoming}
          serviceName={props.serviceName}
          onOpenService={props.onOpenService}
        />
        <Icon name="arrow_forward" size={22} color="var(--cp-text-muted)" />
        <div className="svc-flow-center">
          <ServiceRef slug={props.slug} name={props.name} size={28} iconOnly />
          <strong>{props.name}</strong>
          <span className="cp-code hub-muted">{props.slug}</span>
        </div>
        <Icon name="arrow_forward" size={22} color="var(--cp-text-muted)" />
        <DependencyColumn
          title={t('UX.SVC_FLOW_USES')}
          emptyText={t('UX.SVC_FLOW_NOTHING', { days: props.windowDays })}
          dependencies={props.outgoing}
          serviceName={props.serviceName}
          onOpenService={props.onOpenService}
        />
      </div>
      <p className="hub-muted">{t('SERVICE.DEPS_FOOTNOTE')}</p>
    </div>
  );
}
