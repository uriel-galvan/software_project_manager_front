/**
 * SMART — el detalle de una dependencia A → B: cuántas veces y en qué archivos A importa a B, la cadena del ciclo si lo
 * hay, qué nombres se importan y dónde se usa cada uno (con el texto enmascarado del import). Sin índice en el hub, dice por qué y enseña
 * las ubicaciones del grafo. La URL guarda cuál es (`edge=A~B`), así que el enlace se comparte.
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { copyText } from '@/utils/clipboard';
import { fetchEdgeDetail } from '@/api/codegraph.api';
import { ApiError } from '@/api/client';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { TableSkeleton } from '@/components/common/Skeleton';
import { useHub } from '@/features/shell/HubContext';
import { useAsync } from '@/hooks/useAsync';
import type { EdgeDetail } from '@/types/codeEdgeDetail';
import type { CodeGraphLevel } from '@/types/codegraph';
import { EdgeCycleCard } from './EdgeCycleCard';
import { EdgeFallback } from './EdgeFallback';
import { EdgeRelationDiagram } from './EdgeRelationDiagram';
import { EdgeModelSites } from './EdgeModelSites';
import { EdgeHeader } from './EdgeHeader';
import { EdgeSites } from './EdgeSites';
import { EdgeSymbols } from './EdgeSymbols';
import './edge.css';

interface EdgeDetailScreenProps {
  slug: string;
  level: CodeGraphLevel;
  source: string;
  target: string;
  onBack: () => void;
  onOpenEdge: (source: string, target: string) => void;
}

export function EdgeDetailScreen(props: EdgeDetailScreenProps): React.ReactElement {
  const { slug, level, source, target } = props;
  const { t } = useTranslation();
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
  return <EdgeDetailBody key={`${source}~${target}`} slug={slug} detail={detail} onBack={props.onBack} onOpenEdge={props.onOpenEdge} />;
}

interface EdgeDetailBodyProps {
  slug: string;
  detail: EdgeDetail;
  onBack: () => void;
  onOpenEdge: (source: string, target: string) => void;
}

/** El contenido ya cargado; vive aparte para que el nombre elegido se reinicie al cambiar de dependencia. */
function EdgeDetailBody({ slug, detail, onBack, onOpenEdge }: EdgeDetailBodyProps): React.ReactElement {
  const { t } = useTranslation();
  const hub = useHub();
  const [symbol, setSymbol] = useState<string | null>(null);
  const copy = (text: string, done: string): void => {
    void copyText(text).then((isCopied) => hub.notify(isCopied ? done : t('ENDPOINT.COPY_FAILED'), isCopied ? 'success' : 'error'));
  };
  return (
    <div className="cg-page cg-edge-page" data-testid="edge-detail">
      <EdgeHeader detail={detail} onBack={onBack} onCopy={() => copy(window.location.href, t('UX.EDGE_COPIED'))} />
      <EdgeCycleCard detail={detail} onOpenEdge={onOpenEdge} />
      <EdgeRelationDiagram slug={slug} detail={detail} />
      <div className="cg-edge-cols">
        <EdgeSymbols detail={detail} selected={symbol} onSelect={setSymbol} />
        <div className="cg-edge-right">
          {detail.detail.isAvailable
            ? <EdgeSites detail={detail} symbol={symbol} onCopyPath={(path) => copy(path, t('UX.EDGE_PATH_COPIED'))} />
            : <EdgeFallback detail={detail} />}
          <EdgeModelSites detail={detail} onCopyPath={(path) => copy(path, t('UX.EDGE_PATH_COPIED'))} />
        </div>
      </div>
    </div>
  );
}
