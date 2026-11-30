import { useTranslation } from 'react-i18next';
import { formatDateTime } from '@/utils/format';
import type { AffectedStep, VigenciaCause, VigenciaDetail } from '@/types/guides';

function FileList({ label, files }: { label: string; files: string[] }): React.ReactElement | null {
  if (!files.length) return null;
  return (
    <>
      <h4>{label}</h4>
      <ul>{files.map((file, index) => <li key={index}><code>{file}</code></li>)}</ul>
    </>
  );
}

function AffectedSteps({ steps }: { steps: AffectedStep[] }): React.ReactElement {
  const { t } = useTranslation();
  return (
    <>
      <h4>{t('GUIDES.AFFECTED_STEPS')}</h4>
      {steps.length ? (
        <ul>{steps.map((step, index) => (
          <li key={index}>
            <strong>{step.title || step.section}</strong>{' '}
            {step.step !== undefined ? t('GUIDES.STEP', { number: step.step }) : null}
            <p>{step.text}</p>
          </li>
        ))}</ul>
      ) : <p className="guide-muted">{t('GUIDES.NO_AFFECTED_STEPS')}</p>}
    </>
  );
}

function Cause({ cause }: { cause: VigenciaCause }): React.ReactElement {
  const { t } = useTranslation();
  if (cause.kind === 'front_changed') {
    return (
      <article className="guide-cause">
        <h3>{t('GUIDES.CAUSE.front_changed')}</h3>
        {cause.repo ? <p className="guide-break"><code>{cause.repo}</code></p> : null}
        <div className="guide-columns">
          <p>{t('GUIDES.VALIDATED_COMMIT')}{' '}<code>{cause.validated_commit || '—'}</code></p>
          <p>{t('GUIDES.REPORTED_COMMIT')}{' '}<code>{cause.reported_commit || '—'}</code></p>
        </div>
        {cause.reason ? <p>{cause.reason}</p> : null}
        <FileList label={t('GUIDES.CHANGED_FILES')} files={cause.files} />
        <FileList label={t('GUIDES.AFFECTED_FILES')} files={cause.files_in_guide} />
      </article>
    );
  }

  return (
    <article className="guide-cause">
      <h3>{t(`GUIDES.CAUSE.${cause.kind}`)}</h3>
      <p className="guide-break"><code>{cause.endpoint.method} {cause.endpoint.path}</code></p>
      {cause.kind === 'endpoint_changed' ? (
        <details>
          <summary>{t('GUIDES.COMPARE_CONTRACTS')}</summary>
          <FileList label={t('GUIDES.CHANGED_PATHS')} files={cause.changed} />
          <div className="guide-columns">
            <div>
              <h4>{t('GUIDES.PREVIOUS_CONTRACT')}</h4>
              <pre>{JSON.stringify(cause.contract_was, null, 2)}</pre>
            </div>
            <div>
              <h4>{t('GUIDES.CURRENT_CONTRACT')}</h4>
              <pre>{JSON.stringify(cause.contract_now, null, 2)}</pre>
            </div>
          </div>
        </details>
      ) : (
        <p>{t('GUIDES.RETIRED_AT', { date: formatDateTime(cause.retired_at) })}</p>
      )}
      <AffectedSteps steps={cause.steps} />
    </article>
  );
}

export function GuideValidity({ detail }: { detail: VigenciaDetail }): React.ReactElement | null {
  const { t } = useTranslation();
  const last = detail.validated;
  const isAgentConfirmation = last?.kind === 'confirm' && last.origin === 'mcp';
  if (!detail.causes.length && !isAgentConfirmation) return null;
  return (
    <section className="cp-card guide-panel">
      <h2>{t('GUIDES.VALIDITY')}</h2>
      {isAgentConfirmation ? (
        <div>
          <strong>{t('GUIDES.AGENT_CONFIRMED')}</strong>
          <p className="guide-muted">{last.by} · {formatDateTime(last.at)}</p>
          {last.comment ? <p>{last.comment}</p> : null}
        </div>
      ) : null}
      {detail.causes.map((cause) => (
        <Cause key={cause.kind === 'front_changed' ? cause.kind : `${cause.kind}-${cause.endpoint.id}`}
          cause={cause} />
      ))}
    </section>
  );
}
