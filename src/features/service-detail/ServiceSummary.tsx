/** DUMB — resumen de la ficha: lo esencial del servicio antes de entrar al listado de endpoints. */
import { useTranslation } from 'react-i18next';

interface ServiceSummaryProps {
  endpointCount: number;
  undocumentedCount: number;
  deprecatedCount: number;
  consumerCount: number;
  dependencyCount: number;
  onShowUndocumented: () => void;
  onOpenDependencies: () => void;
}

interface StatProps {
  label: string;
  value: number;
  /** Si la cifra lleva a otra vista, se muestra como botón. */
  onOpen?: () => void;
  isWarning?: boolean;
}

function Stat({ label, value, onOpen, isWarning }: StatProps): React.ReactElement {
  const body = (
    <>
      <span className="hub-stat-label">{label}</span>
      <span className={`hub-stat-value${isWarning && value > 0 ? ' hub-stat-value--warning' : ''}`}>{value}</span>
    </>
  );
  return (
    <li className="hub-stat">
      {onOpen && value > 0 ? <button type="button" className="hub-stat-action" onClick={onOpen}>{body}</button> : <div className="hub-stat-action">{body}</div>}
    </li>
  );
}

export function ServiceSummary(props: ServiceSummaryProps): React.ReactElement {
  const { t } = useTranslation();
  return (
    <ul className="hub-service-summary" aria-label={t('UX.SERVICE_SUMMARY')}>
      <Stat label={t('UX.SUMMARY_ENDPOINTS')} value={props.endpointCount} />
      <Stat label={t('UX.SUMMARY_UNDOCUMENTED')} value={props.undocumentedCount} onOpen={props.onShowUndocumented} isWarning />
      <Stat label={t('UX.SUMMARY_DEPRECATED')} value={props.deprecatedCount} isWarning />
      <Stat label={t('UX.SUMMARY_CONSUMERS')} value={props.consumerCount} onOpen={props.onOpenDependencies} />
      <Stat label={t('UX.SUMMARY_DEPENDS_ON')} value={props.dependencyCount} onOpen={props.onOpenDependencies} />
    </ul>
  );
}
