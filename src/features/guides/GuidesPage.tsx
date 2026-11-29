/** SMART — lista de guías de un servicio, con estado, plantilla, revisiones y filtros. */
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchGuideTemplates, fetchGuides } from '@/api/guides.api';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { Segmented } from '@/components/common/Segmented';
import { TableSkeleton } from '@/components/common/Skeleton';
import { useServiceName } from '@/features/shell/HubContext';
import { useAsync } from '@/hooks/useAsync';
import { formatDateTime } from '@/utils/format';
import {
  EMPTY_GUIDE_FILTERS,
  GUIDE_STATUSES,
  filterGuides,
  hasPendingDraft,
  isPendingReview,
  statusCounts,
  templateSlugs,
  type GuideFilters,
} from '@/utils/guides';
import { GuideStatusBadge, Pill } from './GuideStatusBadge';
import { VigenciaBadges, useCauseText } from './VigenciaBadges';
import type { GuideSummary, GuideTemplate } from '@/types/api';

const COLUMNS = 'minmax(0, 2.2fr) 170px minmax(0, 1.3fr) 150px 140px';

interface GuidesPageProps {
  slug: string;
  onOpenGuide: (guideSlug: string) => void;
}

interface GuidesBundle {
  guides: GuideSummary[];
  templates: GuideTemplate[];
}

export function GuidesPage({ slug, onOpenGuide }: GuidesPageProps): React.ReactElement {
  const { t } = useTranslation();
  const serviceName = useServiceName();
  const [filters, setFilters] = useState<GuideFilters>(EMPTY_GUIDE_FILTERS);

  const bundle = useAsync<GuidesBundle>(
    async (signal) => {
      const [guides, templates] = await Promise.all([
        fetchGuides(slug, undefined, signal),
        // Los nombres de plantilla son un adorno: sin ellos se muestra el slug.
        fetchGuideTemplates(slug, signal).catch((cause: unknown) => {
          if (cause instanceof DOMException && cause.name === 'AbortError') throw cause;
          return [] as GuideTemplate[];
        }),
      ]);
      return { guides, templates };
    },
    [slug],
  );

  const guides = useMemo<GuideSummary[]>(() => bundle.data?.guides ?? [], [bundle.data]);
  const visible = useMemo(() => filterGuides(guides, filters), [guides, filters]);
  const counts = useMemo(() => statusCounts(guides), [guides]);
  const templateNames = useMemo(
    () => new Map((bundle.data?.templates ?? []).map((tpl) => [tpl.slug, tpl.name])),
    [bundle.data],
  );
  const templateOptions = useMemo(() => templateSlugs(guides), [guides]);
  const nameOfTemplate = (templateSlug: string | null): string =>
    templateSlug ? (templateNames.get(templateSlug) ?? templateSlug) : '—';

  const hasFilters = filters.status !== '' || filters.template !== '';

  return (
    <div style={{ flex: 1, padding: '20px var(--cp-sp-5) 48px', maxWidth: 1180 }}>
      <div style={{ marginBottom: 'var(--cp-sp-4)' }}>
        <h1>{t('GUIDES.TITLE', { name: serviceName(slug) })}</h1>
        <div style={{ fontSize: 12, color: 'var(--cp-text-secondary)', marginTop: 3 }}>
          {t('GUIDES.SUBTITLE')}
        </div>
      </div>

      {bundle.error ? <ErrorState error={bundle.error} onRetry={bundle.reload} /> : null}

      {!bundle.error ? (
        <section className="cp-card">
          {guides.length > 0 ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--cp-sp-4)',
                flexWrap: 'wrap',
                padding: '11px var(--cp-sp-4)',
                borderBottom: '1px solid var(--cp-border-subtle)',
              }}
            >
              <Segmented<GuideFilters['status']>
                ariaLabel={t('GUIDES.FILTER_STATUS')}
                value={filters.status}
                onChange={(status) => setFilters((current) => ({ ...current, status }))}
                options={[
                  { value: '', label: t('GUIDES.FILTER_ALL', { count: guides.length }) },
                  ...GUIDE_STATUSES.map((status) => ({
                    value: status,
                    label: t(`GUIDES.STATUS_${status.toUpperCase()}`) + ` ${counts[status]}`,
                  })),
                ]}
              />
              {templateOptions.length > 0 ? (
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
                  <span style={{ color: 'var(--cp-text-secondary)' }}>{t('GUIDES.TEMPLATE')}</span>
                  <select
                    className="cp-select"
                    value={filters.template}
                    onChange={(event) =>
                      setFilters((current) => ({ ...current, template: event.target.value }))
                    }
                  >
                    <option value="">{t('GUIDES.FILTER_ANY_TEMPLATE')}</option>
                    {templateOptions.map((option) => (
                      <option key={option} value={option}>
                        {nameOfTemplate(option)}
                      </option>
                    ))}
                  </select>
                </label>
              ) : null}
              {hasFilters ? (
                <button
                  type="button"
                  onClick={() => setFilters(EMPTY_GUIDE_FILTERS)}
                  style={{
                    border: 0,
                    background: 'transparent',
                    color: 'var(--cp-primary-500)',
                    fontWeight: 600,
                    fontSize: 12,
                    cursor: 'pointer',
                  }}
                >
                  {t('COMMON.CLEAR_FILTERS')}
                </button>
              ) : null}
              <span style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--cp-text-secondary)' }}>
                {t('GUIDES.COUNT_LABEL', { visible: visible.length, total: guides.length })}
              </span>
            </div>
          ) : null}

          <div className="cp-thead" style={{ gridTemplateColumns: COLUMNS, gap: 'var(--cp-sp-3)' }}>
            <span>{t('GUIDES.COL_GUIDE')}</span>
            <span>{t('GUIDES.COL_STATUS')}</span>
            <span>{t('GUIDES.TEMPLATE')}</span>
            <span>{t('GUIDES.COL_REVISIONS')}</span>
            <span>{t('GUIDES.COL_UPDATED')}</span>
          </div>

          {bundle.isLoading && !bundle.data ? <TableSkeleton rows={4} columns={COLUMNS} /> : null}

          {bundle.data && guides.length === 0 ? (
            <EmptyState
              icon="menu_book"
              title={t('GUIDES.EMPTY_TITLE')}
              body={t('GUIDES.EMPTY_BODY')}
            />
          ) : null}

          {guides.length > 0 && visible.length === 0 ? (
            <EmptyState
              compact
              title={t('COMMON.NO_RESULTS')}
              action={
                <button
                  type="button"
                  className="cp-btn cp-btn--ghost"
                  onClick={() => setFilters(EMPTY_GUIDE_FILTERS)}
                >
                  {t('COMMON.CLEAR_FILTERS')}
                </button>
              }
            />
          ) : null}

          {visible.map((guide) => (
            <div
              key={guide.id}
              className="cp-trow cp-trow--clickable"
              role="link"
              tabIndex={0}
              style={{ gridTemplateColumns: COLUMNS, gap: 'var(--cp-sp-3)', fontSize: 12 }}
              onClick={() => onOpenGuide(guide.slug)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') onOpenGuide(guide.slug);
              }}
            >
              <span style={{ minWidth: 0 }}>
                <strong className="cp-ellipsis" style={{ display: 'block' }}>
                  {guide.title || guide.slug}
                </strong>
                <span className="cp-code cp-ellipsis" style={{ display: 'block', color: 'var(--cp-text-secondary)' }}>
                  {guide.slug}
                </span>
                <PendingCauses guide={guide} />
              </span>
              <span style={{ display: 'flex', gap: 4, alignItems: 'center', flexWrap: 'wrap' }}>
                <GuideStatusBadge status={guide.status} />
                <VigenciaBadges vigencia={guide.vigencia} />
              </span>
              <span className="cp-ellipsis">{nameOfTemplate(guide.template)}</span>
              <span style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                <span className="cp-code">
                  {guide.published_revision !== null
                    ? t('GUIDES.REV_PUBLISHED', { number: guide.published_revision })
                    : '—'}
                </span>
                {hasPendingDraft(guide) ? (
                  <Pill
                    tone={guide.draft_valid ? 'info' : 'warn'}
                    label={t(
                      guide.draft_valid ? 'GUIDES.REV_DRAFT_VALID' : 'GUIDES.REV_DRAFT_INVALID',
                      { number: guide.draft_revision },
                    )}
                  />
                ) : null}
              </span>
              <span style={{ color: 'var(--cp-text-secondary)' }}>
                {formatDateTime(guide.updated_at)}
              </span>
            </div>
          ))}
        </section>
      ) : null}
    </div>
  );
}

/** Las causas de una guía pendiente, legibles, bajo su título. */
function PendingCauses({ guide }: { guide: GuideSummary }): React.ReactElement | null {
  const text = useCauseText(guide.vigencia?.causes ?? []);
  if (!isPendingReview(guide) || !text) return null;
  return (
    <span style={{ display: 'block', fontSize: 11, color: 'var(--cp-warning)', marginTop: 2 }}>
      {text}
    </span>
  );
}
