import { Suspense, lazy } from 'react';
import { useTranslation } from 'react-i18next';
import { EmptyState } from '@/components/common/EmptyState';
import { ServicePicker } from '@/components/common/ServicePicker';
import { TableSkeleton } from '@/components/common/Skeleton';
import { ManualAreaNav } from '@/features/guides/ManualAreaNav';
import { useRouteQuery } from '@/hooks/useRouteQuery';
import type { Environment } from '@/types/api';
import type { Route } from '@/types/ui';

const TemplatePage = lazy(() => import('./TemplatePage'));

export function GlobalTemplatesPage({
  env,
  navigate,
}: {
  env: Environment;
  navigate: (route: Route) => void;
}): React.ReactElement {
  const { t } = useTranslation();
  const [query, patch] = useRouteQuery();
  const service = query.get('service') || '';
  return (
    <section>
      <header className="hub-page">
        <div className="hub-page-heading">
          <h1>{t('UX.TEMPLATES')}</h1>
          <p>{t('UX.TEMPLATES_INTRO')}</p>
        </div>
        <ManualAreaNav env={env} active="templates" />
        <ServicePicker value={service} onChange={(slug) => patch({ service: slug })} />
      </header>
      {service ? (
        <Suspense fallback={<TableSkeleton rows={3} columns="1fr" />}>
          <TemplatePage
            key={service}
            service={service}
            env={env}
            hideNavigation
            onOpenTemplate={(template) =>
              navigate({
                screen: 'template',
                env,
                slug: service,
                templateScope: template.scope,
                templateSlug: template.slug,
                templateVersion: template.version,
              })
            }
          />
        </Suspense>
      ) : (
        <EmptyState icon="description" title={t('UX.CHOOSE_SERVICE')} />
      )}
    </section>
  );
}
