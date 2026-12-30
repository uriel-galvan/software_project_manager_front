/**
 * SMART — el detalle de una dependencia A → B: cuántas veces y en qué archivos A importa a B, qué nombres, dónde
 * está cada import (con su texto enmascarado) y el camino de vuelta. Sin índice en el hub, dice por qué y enseña
 * las ubicaciones del grafo. La URL guarda cuál es (`edge=A~B`), así que el enlace se comparte.
 */
import { lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchEdgeDetail } from '@/api/codegraph.api';
import { ApiError } from '@/api/client';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { TableSkeleton } from '@/components/common/Skeleton';
import { useHub } from '@/features/shell/HubContext';
import { useAsync } from '@/hooks/useAsync';
import type { CodeGraphLevel } from '@/types/codegraph';
import { EdgeBackPath } from './EdgeBackPath';
import { EdgeFallback } from './EdgeFallback';
import { EdgeHeader } from './EdgeHeader';
import { EdgeSites } from './EdgeSites';
import { EdgeSymbols } from './EdgeSymbols';

const EdgeMiniFlow = lazy(() => import('./EdgeMiniFlow'));

interface EdgeDetailScreenProps {
  slug: string;
  level: CodeGraphLevel;
  source: string;
  target: string;
  onBack: () => void;
  onOpenEdge: (source: string, target: string) => void;
  onSelectUnit: (unit: string) => void;
}

export function EdgeDetailScreen(props: EdgeDetailScreenProps): React.ReactElement {
  const { slug, level, source, target } = props;
  const { t } = useTranslation();
  const hub = useHub();
  const state = useAsync((signal) => fetchEdgeDetail(slug, source, target, level, signal), [slug, source, target, level]);
  const back = (
    <button type="button" className="cp-btn cp-btn--ghost" onClick={props.onBack}>{t('UX.EDGE_BACK')}</button>
  );

  if (state.isLoading) {
    return (
      <div className="cg-page" role="status" aria-label={t('UX.EDGE_LOADING')}>
        <div className="cp-card"><TableSkeleton columns="2fr 1fr 1fr" rows={6} /></div>
      </div>
    );
  }
  if (state.error instanceof ApiError && state.error.status === 404) {
    return (
      <div className="cg-page" data-testid="edge-not-found">
        <div className="cp-card">
          <EmptyState icon="link_off" title={t('UX.EDGE_NOT_FOUND_TITLE', { source, target })}
            body={t('UX.EDGE_NOT_FOUND_BODY')} action={back} />
        </div>
      </div>
    );
  }
  if (state.error) return <div className="cg-page"><ErrorState error={state.error} onRetry={state.reload} /></div>;
  const detail = state.data;
  if (!detail) {
    return (
      <div className="cg-page">
        <div className="cp-card"><EmptyState icon="account_tree" title={t('CODEGRAPH.EMPTY_TITLE')} body={t('CODEGRAPH.EMPTY_BODY')} action={back} /></div>
      </div>
    );
  }
  return (
    <div className="cg-page" data-testid="edge-detail">
      <section className="cp-card cg-panel">
        <EdgeHeader
          detail={detail}
          onBack={props.onBack}
          onCopy={() => {
            navigator.clipboard.writeText(window.location.href)
              .then(() => hub.notify(t('UX.EDGE_COPIED'), 'success'))
              .catch((cause: unknown) => hub.notify(cause instanceof Error ? cause.message : String(cause), 'error'));
          }}
        />
        <h3>{t('UX.EDGE_DIAGRAM')}</h3>
        <Suspense fallback={<div className="cg-flow-loading" role="status">{t('UX.EXPLORER_LAYOUT_LOADING')}</div>}>
          <EdgeMiniFlow detail={detail} onOpenEdge={props.onOpenEdge} onSelectUnit={props.onSelectUnit} />
        </Suspense>
      </section>
      <div className="cg-edge-grid">
        <EdgeSymbols detail={detail} />
        <EdgeBackPath detail={detail} onOpenEdge={props.onOpenEdge} />
      </div>
      {detail.detail.isAvailable ? <EdgeSites detail={detail} /> : <EdgeFallback detail={detail} />}
    </div>
  );
}
