/** DUMB — encabezado de la pantalla de datos: título, de qué commit es el inventario y las acciones. */
import { useTranslation } from 'react-i18next';
import type { DocumentMeta } from '@/types/datamodel';
import { shortCommit } from '@/utils/docs';
import { formatDateTime } from '@/utils/format';

interface DataHeaderProps {
  title: string;
  meta: DocumentMeta | null;
  children?: React.ReactNode;
}

export function DataHeader({ title, meta, children }: DataHeaderProps): React.ReactElement {
  const { t } = useTranslation();
  return (
    <header className="dm-heading dm-header">
      <div>
        <h1>{title}</h1>
        {meta ? (
          <p className="dm-muted">
            {t('DATAMODEL.COMMIT')}: <span className="cp-code">{shortCommit(meta.commit) || t('DATAMODEL.NO_COMMIT')}</span>
            {' · '}
            {t('DATAMODEL.INVENTORY_DATE')}: {meta.published_at ? formatDateTime(meta.published_at) : t('DATAMODEL.NO_INVENTORY')}
          </p>
        ) : null}
      </div>
      {children ? <div className="dm-actions">{children}</div> : null}
    </header>
  );
}
