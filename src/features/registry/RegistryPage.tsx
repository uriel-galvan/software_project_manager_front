/** SMART — Registro de servicios: dar de alta servicios y ver qué hosts siguen sin dueño. Solo administradoras. */
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ErrorState } from '@/components/common/ErrorState';
import { useHub } from '@/features/shell/HubContext';
import { CreateServiceModal } from '@/features/services/CreateServiceModal';
import { UninstrumentedTable } from '@/features/services/UninstrumentedTable';
import { canCreateService } from '@/utils/permissions';
import { RegistryTable } from './RegistryTable';

interface RegistryPageProps {
  onOpenService: (slug: string) => void;
}

export function RegistryPage({ onOpenService }: RegistryPageProps): React.ReactElement {
  const { t } = useTranslation();
  const hub = useHub();
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const rowsBySlug = useMemo(() => new Map(hub.rows.map((row) => [row.slug, row])), [hub.rows]);
  const services = useMemo(
    () => [...hub.services].sort((a, b) => (a.reg_name || a.reg_slug).localeCompare(b.reg_name || b.reg_slug)),
    [hub.services],
  );
  if (hub.error) return <ErrorState error={hub.error} onRetry={hub.reload} />;

  return (
    <section className="hub-page">
      <div className="hub-page-heading hub-page-heading--actions">
        <div>
          <h1>{t('UX.REGISTRY')}</h1>
          <p className="hub-muted">{t('UX.REGISTRY_INTRO')}</p>
        </div>
        {canCreateService(hub.me) ? (
          <button type="button" className="cp-btn cp-btn--primary" onClick={() => setIsCreating(true)}>
            {t('SERVICES.NEW')}
          </button>
        ) : null}
      </div>

      <section className="cp-card" aria-label={t('UX.REG_LIST')}>
        <div className="cp-card-head">
          <h2 style={{ fontSize: 'var(--cp-fs-body)' }}>{t('UX.REG_LIST')}</h2>
          <span className="cp-code hub-muted" style={{ marginLeft: 'auto' }}>{t('UX.REG_COUNT', { count: services.length })}</span>
        </div>
        <RegistryTable services={services} rowsBySlug={rowsBySlug} isLoading={hub.isLoading} onOpen={onOpenService} />
      </section>

      <UninstrumentedTable hosts={hub.unresolved?.hosts ?? []} isLoading={hub.isLoading} />

      {isCreating ? (
        <CreateServiceModal
          onClose={() => setIsCreating(false)}
          onCreated={(slug) => {
            setIsCreating(false);
            hub.reload();
            onOpenService(slug);
          }}
        />
      ) : null}
    </section>
  );
}
