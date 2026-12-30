/**
 * SMART — la pantalla «Flujos» del Explorador: a la izquierda los endpoints del servicio, a la derecha el flujo del
 * elegido (descripción, aviso de alcance, diagrama, pasos y resumen). Estado en la URL: `op=MÉTODO ruta`, `fq` (búsqueda)
 * y `step` (el paso abierto). El flujo sale de analizar el código sin ejecutarlo.
 */
import { lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { ApiError } from '@/api/client';
import { fetchFlow, fetchFlowOperations } from '@/api/codegraph.api';
import { ErrorState } from '@/components/common/ErrorState';
import { useHub } from '@/features/shell/HubContext';
import { useAsync } from '@/hooks/useAsync';
import { useRouteQuery } from '@/hooks/useRouteQuery';
import type { CodeGraphLevel } from '@/types/codegraph';
import type { FlowDetail, FlowStep } from '@/types/codeFlow';
import { flowAsText, parseOperationParam, type FlowTextLabels } from '@/utils/codeFlow';
import { symbolParam } from '@/utils/codeModule';
import { IndexNotice } from '../IndexNotice';
import { useDebounced } from '../useDebounced';
import { FlowHeader } from './FlowHeader';
import { FlowSummaryCard } from './FlowSummaryCard';
import { OperationPicker } from './OperationPicker';
import { StepList } from './StepList';
import './flows.css';

const FlowDiagram = lazy(() => import('./FlowDiagram'));

interface FlowsScreenProps {
  slug: string;
  level: CodeGraphLevel;
}

export function FlowsScreen({ slug, level }: FlowsScreenProps): React.ReactElement {
  const { t } = useTranslation();
  const hub = useHub();
  const [query, patch] = useRouteQuery();
  const operation = parseOperationParam(query.get('op'));
  const search = query.get('fq') ?? '';
  const rawStep = query.get('step');
  const selected = rawStep !== null && /^\d+$/.test(rawStep) ? Number(rawStep) : null;
  const [draft, setDraft] = useDebounced(search, (value) => patch({ fq: value || undefined }));

  const operations = useAsync((signal) => fetchFlowOperations(slug, level, { q: search || undefined, limit: 100 }, signal), [slug, level, search]);
  const flow = useAsync(
    (signal) => (operation ? fetchFlow(slug, operation, level, signal) : Promise.resolve(null)), [slug, level, operation]);

  const labels: FlowTextLabels = {
    role: (role) => t(`UX.FLOW_ROLE_${role}`),
    crosses: (module) => t('UX.FLOW_CROSSES', { module }),
    reads: (what) => t('UX.FLOW_READS', { what }),
    writes: (what) => t('UX.FLOW_WRITES', { what }),
    cut: (cut) => t(cut.reason === 'depth' ? 'UX.FLOW_CUT_DEPTH' : 'UX.FLOW_CUT_STEPS',
      { more: cut.more, max: cut.reason === 'depth' ? flow.data?.maxDepth : flow.data?.maxSteps, where: `${cut.file}:${cut.line}` }),
    disclaimer: t('UX.FLOW_DISCLAIMER'), noDescription: t('UX.FLOW_NO_DESCRIPTION'),
  };
  const copy = (text: string): void => {
    navigator.clipboard.writeText(text)
      .then(() => hub.notify(t('UX.FLOW_COPIED'), 'success'))
      .catch((cause: unknown) => hub.notify(cause instanceof Error ? cause.message : String(cause), 'error'));
  };
  const openSymbol = (step: FlowStep): void => patch({ screen: 'modules', unit: step.module, sym: symbolParam(step.file, step.qualname), op: undefined, step: undefined, fq: undefined });
  const choose = (value: string): void => patch({ op: value, step: undefined });
  const select = (index: number | null): void => patch({ step: index === null ? undefined : String(index) });

  const detail = flow.data;
  let main: React.ReactNode = <p className="cg-muted" data-testid="flow-hint">{t('UX.FLOW_HINT')}</p>;
  if (operations.data && !operations.data.detail.isAvailable) {
    main = <IndexNotice detail={operations.data.detail} testId="flow-no-index" />;
  } else if (operation) {
    if (flow.error instanceof ApiError && flow.error.status === 404) main = <p className="cg-notice" role="note">{t('UX.FLOW_NOT_FOUND', { operation })}</p>;
    else if (flow.error) main = <ErrorState error={flow.error} onRetry={flow.reload} />;
    else if (flow.isLoading && !detail) main = <p className="cg-muted" role="status">{t('UX.FLOW_LOADING')}</p>;
    else if (detail && !detail.detail.isAvailable) main = <IndexNotice detail={detail.detail} testId="flow-no-index" />;
    else if (detail) main = <FlowBody flow={detail} selected={selected} onSelect={select} onOpenSymbol={openSymbol} copy={copy} labels={labels} />;
  }
  return (
    <div className="cg-modules" data-testid="flows-screen">
      <OperationPicker data={operations.data ?? null} isLoading={operations.isLoading} selected={operation} query={draft}
        onQuery={setDraft} onSelect={choose} />
      <section className="cp-card cg-panel cg-modules-main">{main}</section>
    </div>
  );
}

interface FlowBodyProps {
  flow: FlowDetail;
  selected: number | null;
  onSelect: (index: number | null) => void;
  onOpenSymbol: (step: FlowStep) => void;
  copy: (text: string) => void;
  labels: FlowTextLabels;
}

function FlowBody({ flow, selected, onSelect, onOpenSymbol, copy, labels }: FlowBodyProps): React.ReactElement {
  const { t } = useTranslation();
  return (
    <>
      <FlowHeader flow={flow} onCopyText={() => copy(flowAsText(flow, labels, false))} onCopyWithCode={() => copy(flowAsText(flow, labels, true))} />
      <div className="cg-flow-layout">
        <div className="cg-flow-main">
          <Suspense fallback={<div className="cg-flow-loading" role="status">{t('UX.EXPLORER_LAYOUT_LOADING')}</div>}>
            <FlowDiagram steps={flow.steps} selected={selected} onSelect={onSelect} />
          </Suspense>
          <StepList flow={flow} selected={selected} onSelect={onSelect} onOpenSymbol={onOpenSymbol}
            onCopy={(step) => copy(`${step.file}:${step.line ?? ''} ${step.qualname}\n\n${step.snippet}`.trimEnd())} />
        </div>
        <FlowSummaryCard flow={flow} onSelect={onSelect} />
      </div>
    </>
  );
}
