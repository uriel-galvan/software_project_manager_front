import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchTrace } from '@/api/diagnostics.api';
import { ErrorBreakdown } from '@/components/common/ErrorBreakdown';
import { useHealthCopy } from '@/features/health/useHealthCopy';
import { useAsync } from '@/hooks/useAsync';
import { spanDepths, verdictTone } from '@/utils/diagnostics';
import { exactNumber } from '@/utils/format';
import type { TraceBreak, TracesReport } from '@/types/diagnostics';

interface TracesSectionProps {
  report: TracesReport;
  onOpenService: (service: string) => void;
}

/** Trazas muestreadas: la llamada concreta que no llegó (el destino no la registró) o no continuó. */
export function TracesSection({ report, onOpenService }: TracesSectionProps): React.ReactElement {
  const { t } = useTranslation();
  const copy = useHealthCopy();
  const [opened, setOpened] = useState<string | null>(null);

  return (
    <details className="dg-section" open={report.summary.broken_traces > 0}>
      <summary>
        <span>{t('DIAGNOSTICS.TRACES_TITLE')}</span>
        <span className={`dg-badge${report.summary.broken_traces > 0 ? ' dg-badge--danger' : ''}`}>
          {t('DIAGNOSTICS.TRACES_COUNT', { count: report.summary.broken_traces })}
        </span>
        {report.summary.inconclusive_traces > 0 ? (
          <span className="dg-badge">{t('DIAGNOSTICS.INCONCLUSIVE', { count: report.summary.inconclusive_traces })}</span>
        ) : null}
      </summary>
      <p className="dg-muted">{t('DIAGNOSTICS.TRACES_HINT', { hours: report.window_hours })}</p>
      {report.items.length === 0 ? <p className="dg-muted">{t('DIAGNOSTICS.TRACES_NONE')}</p> : null}
      {report.hidden > 0 ? <p className="dg-muted">{t('DIAGNOSTICS.HIDDEN', { count: report.hidden })}</p> : null}

      {report.items.map((item) => (
        <div key={`${item.kind}-${item.sample_traces[0]}`} className="dg-item">
          <div className="dg-line">
            <span className={`dg-badge${verdictTone(item.verdict) === 'danger' ? ' dg-badge--danger' : ''}`}>
              {t(`DIAGNOSTICS.TRACE_VERDICT_${item.verdict.toUpperCase()}`)}
            </span>
            <span>{t(`DIAGNOSTICS.KIND_${item.kind.toUpperCase()}`)}</span>
            {describe(item, onOpenService)}
            <span className="dg-badge dg-badge--danger" style={{ marginLeft: 'auto' }}>
              {t('DIAGNOSTICS.TRACES_AFFECTED', { count: exactNumber(item.traces) })}
            </span>
          </div>
          <div className="dg-sub">
            <span>{item.why}</span>
            <ErrorBreakdown
              codes={Object.fromEntries(Object.entries(item.outcomes).filter(([key]) => /^\d+$/.test(key)))}
              types={Object.fromEntries(Object.entries(item.outcomes).filter(([key]) => !/^\d+$/.test(key)))}
            />
            {item.last_at ? <span>{t('ENDPOINT.LAST_SEEN', { value: copy.relative(item.last_at) })}</span> : null}
          </div>
          <div className="dg-sub">
            {item.sample_traces.map((traceId) => (
              <button
                key={traceId}
                type="button"
                className="dg-link cp-code"
                aria-expanded={opened === traceId}
                onClick={() => setOpened(opened === traceId ? null : traceId)}
              >
                {traceId.slice(0, 8)}…
              </button>
            ))}
          </div>
          {opened !== null && item.sample_traces.includes(opened) ? <TraceTreeView traceId={opened} /> : null}
        </div>
      ))}
    </details>
  );
}

function describe(item: TraceBreak, onOpenService: (service: string) => void): React.ReactElement {
  const link = (service: string | null, fallback: string): React.ReactElement =>
    service ? (
      <button type="button" className="dg-link" onClick={() => onOpenService(service)}>{service}</button>
    ) : (
      <span className="cp-tag">{fallback}</span>
    );
  if (item.kind === 'sin_registro_en_destino' && item.from && item.to) {
    return (
      <>
        {link(item.from.service, item.from.operation)}
        <span aria-hidden="true">→</span>
        {link(item.to.service, item.to.host)}
        <span className="cp-code">{item.to.method} {item.to.path}</span>
      </>
    );
  }
  return (
    <>
      {link(item.at?.service ?? null, item.at?.operation ?? '')}
      <span className="cp-code">{item.at?.operation}</span>
      <span aria-hidden="true">→</span>
      <span className="cp-code">{item.expected_next}</span>
    </>
  );
}

/** El árbol de una traza: por qué servicios pasó y dónde dejó de continuar (el tramo sin hijo sale marcado). */
function TraceTreeView({ traceId }: { traceId: string }): React.ReactElement {
  const { t } = useTranslation();
  const tree = useAsync((signal) => fetchTrace(traceId, signal), [traceId]);

  if (tree.isLoading) return <p className="dg-muted">{t('DIAGNOSTICS.TREE_LOADING')}</p>;
  if (!tree.data) return <p className="dg-muted">{t('DIAGNOSTICS.TREE_ERROR')}</p>;
  const depths = spanDepths(tree.data.spans);

  return (
    <div className="dg-tree" role="tree" aria-label={t('DIAGNOSTICS.TREE_TITLE')}>
      {tree.data.spans.map((span) => (
        <div
          key={span.span}
          role="treeitem"
          className={`dg-span${span.missing_child ? ' dg-span--missing' : ''}`}
          style={{ paddingLeft: (depths.get(span.span) ?? 0) * 16 }}
        >
          <span className="cp-tag">{t(`DIAGNOSTICS.SPAN_${span.kind.toUpperCase()}`)}</span>
          <strong>{span.service}</strong>
          <span className="cp-code">{span.operation}</span>
          <span className="cp-code">{span.status ?? span.error_type ?? '—'}</span>
          <span className="dg-muted">{span.duration_ms} ms</span>
          {span.missing_child ? <span>{t('DIAGNOSTICS.MISSING_CHILD')}</span> : null}
        </div>
      ))}
      {tree.data.hidden > 0 ? <span className="dg-muted">{t('DIAGNOSTICS.HIDDEN', { count: tree.data.hidden })}</span> : null}
    </div>
  );
}
