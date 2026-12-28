/** SMART — pestaña «Resumen»: qué es el servicio, cuánto se usa y qué tan documentado está. */
import { useMemo } from 'react';
import { fetchDocStatus } from '@/api/docs.api';
import { useAsync } from '@/hooks/useAsync';
import { ServiceFrontendCard } from './ServiceFrontendCard';
import { ServiceSystemCard } from './ServiceSystemCard';
import { DocCoverage } from './DocCoverage';
import { MethodMix } from './MethodMix';
import { ServiceDataCard } from './ServiceDataCard';
import { ServiceStart } from './ServiceStart';
import { ServiceSummary } from './ServiceSummary';
import { methodShares, type ServiceTab } from './serviceTabs';
import type { ServiceDetail } from '@/types/api';

interface ServiceOverviewProps {
  service: ServiceDetail;
  environment: string;
  endpointCount: number;
  undocumentedCount: number;
  methodCounts: Record<string, number>;
  consumerCount: number;
  dependencyCount: number;
  canManage: boolean;
  canDocument: boolean;
  onOpenTab: (tab: ServiceTab) => void;
  onShowUndocumented: () => void;
  onOpenCoverage: () => void;
  onReviewNotes: () => void;
  onOpenService: (slug: string) => void;
  onServiceChanged: () => void;
}

export function ServiceOverview(props: ServiceOverviewProps): React.ReactElement {
  const slug = props.service.reg_slug;
  const docStatus = useAsync(
    (signal) => fetchDocStatus(props.environment, slug, signal),
    [props.environment, slug],
  );
  const coverage = docStatus.data?.services.find((row) => row.service === slug) ?? null;
  const shares = useMemo(() => methodShares(props.methodCounts), [props.methodCounts]);

  return (
    <div className="svc-body">
      <ServiceSummary
        endpointCount={props.endpointCount}
        undocumentedCount={props.undocumentedCount}
        consumerCount={props.consumerCount}
        dependencyCount={props.dependencyCount}
        onShowEndpoints={() => props.onOpenTab('endpoints')}
        onShowUndocumented={props.onShowUndocumented}
        onOpenDependencies={() => props.onOpenTab('dependencies')}
      />
      <div className="svc-grid">
        <div className="svc-column">
          <MethodMix shares={shares} />
          <DocCoverage
            status={coverage}
            isLoading={docStatus.isLoading}
            canDocument={props.canDocument}
            onOpenCoverage={props.onOpenCoverage}
            onReviewNotes={props.onReviewNotes}
          />
        </div>
        <div className="svc-column">
          <ServiceDataCard
            service={props.service}
            environment={props.environment}
            canManage={props.canManage}
            onOpenSettings={() => props.onOpenTab('admin')}
          />
          <ServiceSystemCard service={props.service} onOpenService={props.onOpenService} onChanged={props.onServiceChanged} />
          <div className="service-frontend-slot">
            <ServiceFrontendCard service={slug} onOpenService={props.onOpenService} readOnly />
          </div>
          <ServiceStart onOpenTab={props.onOpenTab} />
        </div>
      </div>
    </div>
  );
}
