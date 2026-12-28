/** SMART — lista de notas técnicas de todos los servicios; el servicio y los filtros viven en la URL. */
import { useTranslation } from 'react-i18next';
import { useRouteQuery } from '@/hooks/useRouteQuery';
import type { Environment } from '@/types/api';
import { NotesPage } from './NotesPage';

export function NotesListPage({ env }: { env: Environment }): React.ReactElement {
  const { t } = useTranslation();
  const [query, patch] = useRouteQuery();
  return (
    <section>
      <header className="hub-page">
        <div className="hub-page-heading">
          <h1>{t('UX.TECHNICAL_NOTES')}</h1>
          <p>{t('UX.TECHNICAL_INTRO')}</p>
        </div>
      </header>
      <NotesPage
        env={env}
        initialService={query.get('service') || ''}
        onServiceChange={(slug) => patch({ service: slug })}
      />
    </section>
  );
}
