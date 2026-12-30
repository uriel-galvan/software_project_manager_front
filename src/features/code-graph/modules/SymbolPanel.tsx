/**
 * SMART — el detalle de un símbolo: su firma, decoradores, endpoint, código (enmascarado, con los números de línea
 * reales), quién lo llama y a quién llama. Lo que el análisis no pudo resolver se dice con cifras, no se adivina.
 */
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { ApiError } from '@/api/client';
import { fetchSymbolDetail } from '@/api/codegraph.api';
import { ErrorState } from '@/components/common/ErrorState';
import { useHub } from '@/features/shell/HubContext';
import { useAsync } from '@/hooks/useAsync';
import type { CodeGraphLevel } from '@/types/codegraph';
import type { SymbolLink } from '@/types/codeModule';
import { symbolAsText } from '@/utils/codeModule';
import { CallLinks } from './CallLinks';
import { CodeBlock } from './CodeBlock';

interface SymbolPanelProps {
  slug: string;
  level: CodeGraphLevel;
  unit: string;
  file: string;
  qualname: string;
  onClose: () => void;
  onOpen: (link: SymbolLink) => void;
}

export function SymbolPanel({ slug, level, unit, file, qualname, onClose, onOpen }: SymbolPanelProps): React.ReactElement {
  const { t } = useTranslation();
  const hub = useHub();
  const state = useAsync((signal) => fetchSymbolDetail(slug, unit, file, qualname, level, signal), [slug, unit, file, qualname, level]);
  const panel = useRef<HTMLElement>(null);
  // Se elige desde la tabla, que puede quedar más abajo: al cambiar de símbolo el panel se pone a la vista.
  useEffect(() => {
    panel.current?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' });
  }, [file, qualname]);
  const detail = state.data;
  const symbol = detail?.symbol ?? null;
  const copy = (): void => {
    if (!symbol) return;
    navigator.clipboard.writeText(symbolAsText(symbol.file, symbol.line, symbol.qualname, symbol.snippet))
      .then(() => hub.notify(t('UX.MOD_SYM_COPIED'), 'success'))
      .catch((cause: unknown) => hub.notify(cause instanceof Error ? cause.message : String(cause), 'error'));
  };

  let body: React.ReactNode;
  if (state.isLoading) body = <p className="cg-muted" role="status">{t('UX.MOD_SYM_LOADING')}</p>;
  else if (state.error instanceof ApiError && state.error.status === 404) body = <p className="cg-notice" role="note">{t('UX.MOD_SYM_NOT_FOUND')}</p>;
  else if (state.error) body = <ErrorState error={state.error} onRetry={state.reload} />;
  else if (!symbol || !detail) body = <p className="cg-notice" role="note">{t('UX.MOD_SYM_NOT_FOUND')}</p>;
  else {
    const { calls } = detail;
    body = (
      <>
        <p className="cp-code cg-sig" data-testid="symbol-signature">{symbol.signature}</p>
        <p className="cg-muted cp-code">{symbol.file}:{symbol.line}–{symbol.endLine}</p>
        {symbol.doc ? <p>{symbol.doc}</p> : null}
        {symbol.decorators.length > 0 ? (
          <p className="cg-muted">{t('UX.MOD_SYM_DECORATORS')}: <span className="cp-code">{symbol.decorators.join(', ')}</span></p>
        ) : null}
        {symbol.exposed.length > 0 ? (
          <p>{t('UX.MOD_SYM_EXPOSED')}: {symbol.exposed.map((endpoint) => <span key={endpoint} className="cg-chip cg-chip--endpoint">{endpoint}</span>)}</p>
        ) : null}
        <h4>{t('UX.MOD_SYM_CODE')}</h4>
        {symbol.hasSnippet ? (
          <>
            <CodeBlock code={symbol.snippet} firstLine={symbol.line} onCopy={copy} />
            {symbol.truncated ? <p className="cg-muted">{t('UX.MOD_SYM_TRUNCATED', { end: symbol.endLine, file: symbol.file })}</p> : null}
          </>
        ) : <p className="cg-notice" role="note">{t('UX.MOD_SYM_NO_CODE')}</p>}
        {calls.total !== null && calls.resolved !== null ? (
          <p className="cg-muted" data-testid="symbol-calls">
            {t('UX.MOD_SYM_CALLS', { resolved: calls.resolved, total: calls.total })}
            {calls.unresolved ? ` ${t('UX.MOD_SYM_CALLS_HELP')}` : ''}
          </p>
        ) : null}
        {detail.accesses.length > 0 ? (
          <section className="cg-calls" aria-label={t('UX.FLOW_ACCESS_TITLE')} data-testid="symbol-accesses">
            <h4>{t('UX.FLOW_ACCESS_TITLE')} <span className="cg-muted">({detail.accesses.length})</span></h4>
            <ul className="cg-call-list">
              {detail.accesses.map((access) => (
                <li key={`${access.op}:${access.model}`}>
                  <span className={`cg-chip cg-access cg-access--${access.op}`}>{t(access.op === 'write' ? 'UX.FLOW_WRITES_SHORT' : 'UX.FLOW_READS_SHORT')}</span>
                  <span className="cp-code">{access.model}</span>
                  <span className="cg-muted">{access.table ? `${t('UX.FLOW_TABLE')} ${access.table}` : t('UX.FLOW_NO_TABLE')}</span>
                  <span className="cg-muted cp-code">{access.callFile}:{access.line} · {t('UX.MOD_SYM_TIMES', { count: access.count })}</span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        <div className="cg-edge-grid">
          <CallLinks title={t('UX.MOD_SYM_CALLERS')} emptyText={t('UX.MOD_SYM_NO_CALLERS')} links={detail.callers}
            total={detail.callersTotal} testId="symbol-callers" onOpen={onOpen} />
          <CallLinks title={t('UX.MOD_SYM_CALLEES')} emptyText={t('UX.MOD_SYM_NO_CALLEES')} links={detail.callees}
            total={detail.calleesTotal} testId="symbol-callees" onOpen={onOpen} />
        </div>
      </>
    );
  }
  return (
    <section ref={panel} className="cp-card cg-panel cg-symbol" aria-label={t('UX.MOD_SYM_ARIA', { name: qualname })} data-testid="symbol-panel">
      <div className="cg-heading">
        <h3 className="cp-code">{qualname}</h3>
        <button type="button" className="cp-btn cp-btn--ghost" onClick={onClose}>{t('UX.MOD_SYM_CLOSE')}</button>
      </div>
      {body}
    </section>
  );
}
