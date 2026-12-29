/**
 * DUMB — cobertura de los frontends que pueden llamar a este backend. Sin una declaración vigente de que la lista
 * está completa, el hub no dice que un módulo «no lo usa nadie»: puede haber un frontend que nadie registró.
 */
import { useTranslation } from 'react-i18next';
import type { ConsumerCoverage as Coverage } from '@/types/codegraph';

interface ConsumerCoverageProps {
  coverage: Coverage;
  onDeclare: () => void;
  onRetract: () => void;
}

export function ConsumerCoverage({ coverage, onDeclare, onRetract }: ConsumerCoverageProps): React.ReactElement {
  const { t } = useTranslation();
  const declaration = coverage.declaration;
  const isFull = coverage.coverage === 'full';
  return (
    <section className={`cg-consumers cg-consumers--${coverage.coverage}`} data-testid="code-consumers">
      <div className="cg-consumers-head">
        <strong>{t(isFull ? 'CODEGRAPH.CONSUMERS.FULL' : 'CODEGRAPH.CONSUMERS.PARTIAL')}</strong>
        {coverage.reason ? <span className="cg-muted">{t(`CODEGRAPH.CONSUMERS.REASON.${coverage.reason}`)}</span> : null}
      </div>
      <p className="cg-muted">
        {t('CODEGRAPH.CONSUMERS.ANALYZED', { list: coverage.analyzed.join(', ') || t('CODEGRAPH.CONSUMERS.NONE') })}
        {coverage.notAnalyzed.length > 0
          ? ` · ${t('CODEGRAPH.CONSUMERS.NOT_ANALYZED', { list: coverage.notAnalyzed.join(', ') })}`
          : ''}
      </p>
      {declaration ? (
        <p className="cg-muted" data-testid="code-consumers-declaration">
          {t('CODEGRAPH.CONSUMERS.DECLARED_BY', {
            by: declaration.by, date: new Date(declaration.at).toLocaleDateString('es-MX'), reason: declaration.reason,
          })}
        </p>
      ) : null}
      <div className="cg-consumers-actions">
        <button type="button" className="cp-btn cp-btn--ghost" onClick={onDeclare} data-testid="code-consumers-declare">
          {t(declaration ? 'CODEGRAPH.CONSUMERS.REDECLARE' : 'CODEGRAPH.CONSUMERS.DECLARE')}
        </button>
        {declaration ? (
          <button type="button" className="cp-btn cp-btn--ghost" onClick={onRetract} data-testid="code-consumers-retract">
            {t('CODEGRAPH.CONSUMERS.RETRACT')}
          </button>
        ) : null}
      </div>
    </section>
  );
}
