/** SMART — pestaña de administración: ficha, alias de red y tokens. */
import { ServiceFrontendCard } from '@/features/service-detail/ServiceFrontendCard';
import { HostsCard } from './HostsCard';
import { ServiceCardForm } from './ServiceCardForm';
import { TokensCard } from './TokensCard';
import type { ServiceDetail } from '@/types/api';

interface ServiceAdminTabProps {
  service: ServiceDetail;
  canEditRepository: boolean;
  /** La ficha o sus alias cambiaron: hay que releer el servicio. */
  onServiceChanged: () => void;
  onOpenService: (slug: string) => void;
}

export function ServiceAdminTab({
  service,
  canEditRepository,
  onServiceChanged,
  onOpenService,
}: ServiceAdminTabProps): React.ReactElement {
  return (
    <div style={{ padding: '0 var(--cp-sp-5)' }}>
      <ServiceCardForm
        service={service}
        canEditRepository={canEditRepository}
        onSaved={onServiceChanged}
      />
      <ServiceFrontendCard service={service.reg_slug} onOpenService={onOpenService} />
      <HostsCard slug={service.reg_slug} hosts={service.hosts} onChanged={onServiceChanged} />
      <TokensCard slug={service.reg_slug} />
    </div>
  );
}
