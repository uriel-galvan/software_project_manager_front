/**
 * SMART — en la pestaña «Dependencias» de un servicio: dónde fallan sus llamadas HTTP, dónde se corta una cadena
 * A → B → C y qué trazas concretas no continuaron. Lo mismo que el MCP lee con `inspeccionar` (errores, continuidad, trazas).
 */
import { useTranslation } from 'react-i18next';
import { fetchContinuity, fetchErrors, fetchTraceBreaks } from '@/api/diagnostics.api';
import { useAsync } from '@/hooks/useAsync';
import { exactNumber } from '@/utils/format';
import { ContinuitySection } from './ContinuitySection';
import { ErrorsSection } from './ErrorsSection';
import { TracesSection } from './TracesSection';
import './diagnostics.css';
import { useEnvironment, useWindowDays } from '@/stores/hubSelectors';

interface DiagnosticsPanelProps {
  slug: string;
  onOpenEndpoint: (service: string, endpointId: number) => void;
  onOpenService: (service: string) => void;
}

export function DiagnosticsPanel({ slug, onOpenService }: DiagnosticsPanelProps): React.ReactElement | null {
  const { t } = useTranslation();
  const environment = useEnvironment();
  const windowDays = useWindowDays();
  const errors = useAsync((signal) => fetchErrors(slug, { days: windowDays, environment }, signal), [slug, environment, windowDays]);
  const continuity = useAsync((signal) => fetchContinuity(slug, { days: windowDays, environment }, signal), [slug, environment, windowDays]);
  const traces = useAsync((signal) => fetchTraceBreaks(slug, { days: windowDays, environment }, signal), [slug, environment, windowDays]);

  // Sin datos de ninguna de las tres no hay nada que enseñar: ni errores, ni cadenas vigiladas, ni cortes.
  const nothing =
    errors.data && continuity.data && traces.data &&
    errors.data.summary.errors === 0 && errors.data.hidden === 0 &&
    continuity.data.items.length === 0 && continuity.data.watched_continuations === 0 &&
    traces.data.items.length === 0;
  if (nothing) return null;
  if (!errors.data && !continuity.data && !traces.data) return null;

  return (
    <section className="cp-card dg-panel" aria-label={t('DIAGNOSTICS.TITLE')} data-testid="diagnostics-panel">
      <div className="dg-heading">
        <h2>{t('DIAGNOSTICS.TITLE')}</h2>
        <span className="dg-muted">{t('DIAGNOSTICS.HINT', { days: exactNumber(windowDays), env: environment })}</span>
      </div>
      {errors.data ? <ErrorsSection report={errors.data} onOpenService={onOpenService} /> : null}
      {continuity.data ? <ContinuitySection report={continuity.data} onOpenService={onOpenService} /> : null}
      {traces.data ? <TracesSection report={traces.data} onOpenService={onOpenService} /> : null}
    </section>
  );
}
