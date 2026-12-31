/** SMART — pestaña «Cobertura»: qué endpoints no tienen documentación, cuáles esperan validación y cuáles están al día. */
import { useTranslation } from 'react-i18next';
import { fetchDocStatus } from '@/api/docs.api';
import { TableSkeleton } from '@/components/common/Skeleton';
import { ApiErrorBanner } from '@/components/common/ApiErrorBanner';
import { useCachedAsync } from '@/hooks/useCachedAsync';
import type { Environment } from '@/types/api';
import { CoverageGroup } from './CoverageGroup';
import { coverageLists } from './coverageRows';

interface ServiceCoverageTabProps {
  slug: string;
  environment: Environment;
  onOpenEndpoint: (id: number) => void;
  /** Quien puede documentar el servicio ve el acceso a Documentar. */
  onOpenDocumentar?: () => void;
}

export function ServiceCoverageTab(props: ServiceCoverageTabProps): React.ReactElement {
  const { t } = useTranslation();
  const status = useCachedAsync(
    `${props.slug}/${props.environment}/docstatus`,
    (signal) => fetchDocStatus(props.environment, props.slug, signal),
  );

  if (status.isLoading && !status.data) return <div className="svc-body"><TableSkeleton columns="1fr 1fr 1fr" rows={6} /></div>;
  if (!status.data) {
    return <div className="svc-body">{status.error ? <ApiErrorBanner error={status.error} /> : null}</div>;
  }

  const row = status.data.services.find((item) => item.service === props.slug);
  const lists = coverageLists(status.data);
  const toValidateTotal = row?.unverified ?? lists.toValidate.length;
  const documentedTotal = row ? row.documented - row.unverified : lists.documented.length;

  return (
    <div className="svc-body cov-page">
      {props.onOpenDocumentar ? (
        <div className="cov-actions">
          <button type="button" className="hub-link-button" onClick={props.onOpenDocumentar}>{t('UX.COV_OPEN_DOCUMENTAR')}</button>
        </div>
      ) : null}
      <CoverageGroup
        title={t('UX.COV_MISSING')} hint={t('UX.COV_MISSING_HINT')} tone="bad"
        rows={lists.missing} total={row?.pending ?? lists.missing.length}
        emptyText={t('UX.COV_MISSING_NONE')} onOpenEndpoint={props.onOpenEndpoint}
      />
      <CoverageGroup
        title={t('UX.COV_TO_VALIDATE')} hint={t('UX.COV_TO_VALIDATE_HINT')} tone="warn"
        rows={lists.toValidate} total={toValidateTotal}
        emptyText={t('UX.COV_TO_VALIDATE_NONE')} onOpenEndpoint={props.onOpenEndpoint}
      />
      <CoverageGroup
        title={t('UX.COV_DOCUMENTED')} hint={t('UX.COV_DOCUMENTED_HINT')} tone="ok"
        rows={lists.documented} total={documentedTotal}
        emptyText={t('UX.COV_DOCUMENTED_NONE')} onOpenEndpoint={props.onOpenEndpoint}
      />
    </div>
  );
}
