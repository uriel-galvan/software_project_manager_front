/** DUMB — los servicios dados de alta en el hub y si ya mandan datos en este entorno. */
import { useTranslation } from 'react-i18next';
import { EmptyState } from '@/components/common/EmptyState';
import { TableSkeleton } from '@/components/common/Skeleton';
import type { ServiceSummary } from '@/types/api';
import type { ServiceRow } from '@/types/ui';

const COLUMNS = '1.6fr 1fr 1fr 120px';

interface RegistryTableProps {
  services: readonly ServiceSummary[];
  /** Filas del catálogo del entorno por slug: quien no aparece aún no manda datos. */
  rowsBySlug: ReadonlyMap<string, ServiceRow>;
  isLoading: boolean;
  onOpen: (slug: string) => void;
}

export function RegistryTable({ services, rowsBySlug, isLoading, onOpen }: RegistryTableProps): React.ReactElement {
  const { t } = useTranslation();
  if (isLoading) return <TableSkeleton columns={COLUMNS} rows={4} />;
  if (services.length === 0) return <EmptyState compact icon="inventory_2" title={t('UX.REG_EMPTY')} body={t('UX.REG_EMPTY_BODY')} />;
  return (
    <>
      <div className="cp-thead" style={{ gridTemplateColumns: COLUMNS, gap: 'var(--cp-sp-3)' }}>
        <span>{t('UX.REG_COL_SERVICE')}</span>
        <span>{t('UX.REG_COL_TEAM')}</span>
        <span>{t('UX.REG_COL_STATE')}</span>
        <span />
      </div>
      {services.map((service) => {
        const row = rowsBySlug.get(service.reg_slug);
        return (
          <div key={service.reg_slug} className="cp-trow" style={{ gridTemplateColumns: COLUMNS, gap: 'var(--cp-sp-3)' }}>
            <span style={{ minWidth: 0 }}>
              <strong className="cp-ellipsis" style={{ display: 'block' }}>{service.reg_name || service.reg_slug}</strong>
              <span className="cp-code hub-muted">{service.reg_slug}</span>
            </span>
            <span className="cp-ellipsis">{service.reg_owner_team || <span className="hub-muted">{t('UX.REG_NO_TEAM')}</span>}</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              {row ? (
                <span style={{ color: 'var(--cp-success-fg)', fontWeight: 600 }}>{t('UX.REG_WITH_DATA', { count: row.endpointCount })}</span>
              ) : (
                <span className="hub-muted">{t('UX.REG_NO_DATA')}</span>
              )}
            </span>
            <span style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="button" className="cp-btn cp-btn--ghost" onClick={() => onOpen(service.reg_slug)}>
                {t('UX.REG_OPEN')}
              </button>
            </span>
          </div>
        );
      })}
    </>
  );
}
