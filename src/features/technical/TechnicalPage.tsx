import { useTranslation } from 'react-i18next';
import { EmptyState } from '@/components/common/EmptyState';
import { ServicePicker } from '@/components/common/ServicePicker';
import { NotesPage } from '@/features/notes/NotesPage';
import { ServiceDetailPage } from '@/features/service-detail/ServiceDetailPage';
import { useRouteQuery } from '@/hooks/useRouteQuery';
import { routeToHash } from '@/hooks/useHashRoute';
import type { Route } from '@/types/ui';
import { dataRoute } from '@/utils/datamodel';

export function TechnicalPage({
  route,
  navigate,
}: {
  route: Route;
  navigate: (route: Route) => void;
}): React.ReactElement {
  const { t } = useTranslation();
  const [query, patch] = useRouteQuery();
  // `section=modules` es el enlace de antes: hoy es la lista de notas con el filtro "Módulo".
  const rawSection = query.get('section') || 'endpoints';
  const section = rawSection === 'modules' ? 'notes' : rawSection;
  const service = query.get('service') || '';
  const env = route.env;
  return (
    <section>
      <header className="hub-page">
        <div className="hub-page-heading">
          <h1>{t('UX.TECHNICAL')}</h1>
          <p>{t('UX.TECHNICAL_INTRO')}</p>
        </div>
        <nav className="hub-section-nav" aria-label={t('UX.TECHNICAL')}>
          {['endpoints', 'notes'].map((value) => (
            <a
              key={value}
              href={`#${routeToHash({ screen: 'technical', env, search: new URLSearchParams({ section: value, ...(service ? { service } : {}) }).toString() })}`}
              aria-current={section === value ? 'page' : undefined}
            >
              {t(`UX.${value === 'notes' ? 'TECHNICAL_NOTES' : value.toUpperCase()}`)}
            </a>
          ))}
        </nav>
        {section === 'endpoints' && (
          <ServicePicker
            value={service}
            onChange={(slug) => patch({ service: slug, tab: undefined, q: undefined })}
          />
        )}
      </header>
      {section === 'endpoints' ? (
        service ? (
          <ServiceDetailPage
            key={service}
            slug={service}
            showGuides={false}
            technicalOnly
            onChangeGuidesTab={() => navigate({ screen: 'guides', env, slug: service })}
            onOpenService={(slug) => navigate({ screen: 'service', env, slug })}
            onOpenData={(slug) => navigate(dataRoute(env, slug))}
            onOpenEndpoint={(slug, endpointId) =>
              navigate({ screen: 'endpoint', env, slug, endpointId })
            }
          />
        ) : (
          <EmptyState icon="api" title={t('UX.SELECT_ENDPOINT_SERVICE')} />
        )
      ) : (
        <NotesPage
          env={env}
          initialType={rawSection === 'modules' ? 'modulo' : ''}
          initialService={service}
          onServiceChange={(slug) => patch({ service: slug })}
        />
      )}
    </section>
  );
}
