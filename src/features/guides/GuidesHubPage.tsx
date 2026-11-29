/** SMART — pantalla global «Guías»: qué guías hay en el hub, cuáles esperan a una persona y dónde. */
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { TableSkeleton } from '@/components/common/Skeleton';
import { useHub, useServiceName } from '@/features/shell/HubContext';
import { routeToHash } from '@/hooks/useHashRoute';
import {
  GUIDES_LIST_LIMIT,
  filterHubGuides,
  guideServices,
  hubFilterCounts,
  initialHubFilter,
  isListTruncated,
  type HubFilterKey,
} from '@/utils/guidesIndex';
import { useGuidesIndex } from './GuidesIndexContext';
import { HubFilterCards, HubToolbar } from './GuidesHubFilters';
import { GuidesHubTable, HUB_COLUMNS, HUB_MIN_WIDTH } from './GuidesHubTable';
import type { GuideSummary } from '@/types/api';

interface GuidesHubPageProps {
  /** Abre la ficha de una guía recordando que se llegó desde esta pantalla. */
  onOpenGuide: (service: string, guideSlug: string) => void;
  onOpenServiceGuides: (service: string) => void;
  /** Dónde se conecta el MCP (pantalla de Documentación). */
  onOpenDocs: () => void;
}

export function GuidesHubPage(props: GuidesHubPageProps): React.ReactElement {
  const { t } = useTranslation();
  const hub = useHub();
  const index = useGuidesIndex();
  const nameOf = useServiceName();

  // Mientras la persona no elija, manda el filtro que sale de los datos (y se reevalúa al refrescar).
  const [chosen, setChosen] = useState<HubFilterKey | null>(null);
  const [service, setService] = useState<string>('');
  const [text, setText] = useState<string>('');

  const guides = index.guides;
  const counts = useMemo(() => hubFilterCounts(guides), [guides]);
  const filter = chosen ?? initialHubFilter(guides);
  const visible = useMemo(
    () => filterHubGuides(guides, { filter, service, text }),
    [guides, filter, service, text],
  );
  const services = useMemo(
    () => guideServices(guides).map((slug) => ({ slug, name: nameOf(slug) })),
    [guides, nameOf],
  );

  const showAll = (): void => {
    setChosen('all');
    setService('');
    setText('');
  };

  const guideHref = (guide: GuideSummary): string =>
    `#${routeToHash({
      env: hub.environment,
      screen: 'guide',
      slug: guide.service,
      guideSlug: guide.slug,
      from: 'guidesHub',
    })}`;
  const serviceHref = (slug: string): string =>
    `#${routeToHash({ env: hub.environment, screen: 'guides', slug, from: 'guidesHub' })}`;

  const hasData = index.guides.length > 0;

  return (
    <div style={{ flex: 1, padding: '20px var(--cp-sp-5) 48px', maxWidth: 1180 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: 'var(--cp-sp-4)',
          marginBottom: 'var(--cp-sp-4)',
        }}
      >
        <div>
          <h1>{t('GUIDES_HUB.TITLE')}</h1>
          <p
            style={{
              fontSize: 12,
              color: 'var(--cp-text-secondary)',
              margin: '3px 0 0',
              maxWidth: 720,
              textWrap: 'pretty',
            }}
          >
            {t('GUIDES_HUB.INTRO')}
          </p>
        </div>
        <button
          type="button"
          className="cp-btn cp-btn--ghost"
          style={{ marginLeft: 'auto' }}
          onClick={index.reload}
        >
          {t('GUIDES_HUB.REFRESH')}
        </button>
      </div>

      {index.error ? <ErrorState error={index.error} onRetry={index.reload} /> : null}

      {!index.error && hasData ? (
        <HubFilterCards active={filter} counts={counts} onChange={setChosen} />
      ) : null}

      {!index.error ? (
        <section className="cp-card">
          {hasData ? (
            <HubToolbar
              services={services}
              service={service}
              text={text}
              visible={visible.length}
              total={guides.length}
              onService={setService}
              onText={setText}
            />
          ) : null}

          {hasData && isListTruncated(guides.length) ? (
            <div
              className="cp-banner cp-banner--warning"
              style={{ margin: 'var(--cp-sp-3) var(--cp-sp-4) 0' }}
            >
              {t('GUIDES_HUB.TRUNCATED', { count: GUIDES_LIST_LIMIT })}
            </div>
          ) : null}

          {!index.isLoading && !hasData ? (
            <EmptyState
              icon="menu_book"
              title={t('GUIDES_HUB.EMPTY_TITLE')}
              body={t('GUIDES_HUB.EMPTY_BODY')}
              action={
                <button type="button" className="cp-btn cp-btn--primary" onClick={props.onOpenDocs}>
                  {t('GUIDES_HUB.EMPTY_ACTION')}
                </button>
              }
            />
          ) : null}

          {hasData && visible.length === 0 ? (
            <EmptyState
              compact
              title={t('GUIDES_HUB.NO_MATCH_TITLE')}
              body={
                service || text.trim()
                  ? t('GUIDES_HUB.NO_MATCH_BODY')
                  : t(`GUIDES_HUB.NO_MATCH_${filter.toUpperCase()}`)
              }
              action={
                <button type="button" className="cp-btn cp-btn--ghost" onClick={showAll}>
                  {t('GUIDES_HUB.SHOW_ALL')}
                </button>
              }
            />
          ) : null}

          {index.isLoading || visible.length > 0 ? (
            // Debajo de HUB_MIN_WIDTH la tabla se desplaza en horizontal; la barra de filtros no.
            <div style={{ overflowX: 'auto' }}>
              <div style={{ minWidth: HUB_MIN_WIDTH }}>
                {index.isLoading ? <TableSkeleton rows={4} columns={HUB_COLUMNS} /> : null}
                {visible.length > 0 ? (
                  <GuidesHubTable
                    guides={visible}
                    nameOf={nameOf}
                    guideHref={guideHref}
                    serviceHref={serviceHref}
                    onOpenGuide={(guide) => props.onOpenGuide(guide.service, guide.slug)}
                    onOpenService={props.onOpenServiceGuides}
                  />
                ) : null}
              </div>
            </div>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
