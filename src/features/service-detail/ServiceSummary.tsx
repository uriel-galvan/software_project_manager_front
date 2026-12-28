/** DUMB — cifras de la ficha: cada una dice qué es y, si lleva a otra vista, a dónde. */
import { useTranslation } from 'react-i18next';

interface ServiceSummaryProps {
  endpointCount: number;
  undocumentedCount: number;
  consumerCount: number;
  dependencyCount: number;
  onShowEndpoints: () => void;
  onShowUndocumented: () => void;
  onOpenDependencies: () => void;
}

interface StatProps {
  label: string;
  value: number;
  /** Texto del enlace; sin él (o con la cifra en cero) la tarjeta no lleva a ningún lado. */
  actionLabel?: string;
  onOpen?: () => void;
  isWarning?: boolean;
}

function Stat({ label, value, actionLabel, onOpen, isWarning }: StatProps): React.ReactElement {
  const body = (
    <>
      <span className="hub-stat-label">{label}</span>
      <span className={`hub-stat-value${isWarning && value > 0 ? ' hub-stat-value--warning' : ''}`}>{value}</span>
      {actionLabel && onOpen && value > 0 ? <span className="hub-stat-hint">{actionLabel}</span> : null}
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
      <Stat label={t('UX.SUMMARY_ENDPOINTS')} value={props.endpointCount} actionLabel={t('UX.SVC_SEE_ALL')} onOpen={props.onShowEndpoints} />
      <Stat label={t('UX.SUMMARY_UNDOCUMENTED')} value={props.undocumentedCount} actionLabel={t('UX.SVC_SEE_WHICH')} onOpen={props.onShowUndocumented} isWarning />
      <Stat label={t('UX.SUMMARY_CONSUMERS')} value={props.consumerCount} actionLabel={t('UX.SVC_SEE_DEPENDENCIES')} onOpen={props.onOpenDependencies} />
      <Stat label={t('UX.SUMMARY_DEPENDS_ON')} value={props.dependencyCount} actionLabel={t('UX.SVC_SEE_DEPENDENCIES')} onOpen={props.onOpenDependencies} />
    </ul>
  );
}
