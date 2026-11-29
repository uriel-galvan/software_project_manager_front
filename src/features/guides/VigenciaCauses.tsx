/** Lo que cambió en cada causa de una guía pendiente: endpoint y contrato, retiro, o front, y los pasos afectados. */
import { useTranslation } from 'react-i18next';
import { MethodBadge } from '@/components/common/MethodBadge';
import { formatDateTime } from '@/utils/format';
import { causeLabelKey, takeFirst } from '@/utils/guides';
import type { VigenciaCause, VigenciaEndpointRef, VigenciaStep } from '@/types/api';

/** Tope de archivos y pasos que se listan; el resto se resume con un «y N más». */
const MAX_LISTED = 12;

const SMALL: React.CSSProperties = { fontSize: 11, color: 'var(--cp-text-secondary)' };

function Endpoint({ endpoint }: { endpoint: VigenciaEndpointRef }): React.ReactElement {
  return (
    <span style={{ display: 'inline-flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
      <MethodBadge method={endpoint.method} />
      <span className="cp-code" style={{ overflowWrap: 'anywhere' }}>
        {endpoint.path}
      </span>
    </span>
  );
}

function CodeList({
  items,
  label,
}: {
  items: readonly string[];
  label: string;
}): React.ReactElement | null {
  const { t } = useTranslation();
  if (items.length === 0) return null;
  const { shown, hidden } = takeFirst(items, MAX_LISTED);
  return (
    <div>
      <div style={SMALL}>{label}</div>
      <ul style={{ margin: '2px 0 0', paddingLeft: 18 }}>
        {shown.map((item) => (
          <li key={item} className="cp-code" style={{ overflowWrap: 'anywhere' }}>
            {item}
          </li>
        ))}
        {hidden > 0 ? <li style={SMALL}>{t('GUIDES.CAUSE_MORE', { count: hidden })}</li> : null}
      </ul>
    </div>
  );
}

function Steps({ steps }: { steps: readonly VigenciaStep[] }): React.ReactElement | null {
  const { t } = useTranslation();
  if (steps.length === 0) return null;
  const { shown, hidden } = takeFirst(steps, MAX_LISTED);
  return (
    <div>
      <div style={SMALL}>{t('GUIDES.CAUSE_STEPS')}</div>
      <ul style={{ margin: '2px 0 0', paddingLeft: 18 }}>
        {shown.map((step, index) => (
          <li
            key={`${step.section ?? ''}-${step.step ?? step.block ?? ''}-${index}`}
            style={{ overflowWrap: 'anywhere' }}
          >
            <strong>
              {step.title || step.section || '—'}
              {step.step !== undefined ? ` · ${t('GUIDES.CAUSE_STEP', { number: step.step })}` : ''}
            </strong>
            {step.text ? (
              <span style={{ color: 'var(--cp-text-secondary)' }}>{`: ${step.text}`}</span>
            ) : null}
          </li>
        ))}
        {hidden > 0 ? <li style={SMALL}>{t('GUIDES.CAUSE_MORE', { count: hidden })}</li> : null}
      </ul>
    </div>
  );
}

function CauseBody({ cause }: { cause: VigenciaCause }): React.ReactElement | null {
  const { t } = useTranslation();
  switch (cause.kind) {
    case 'endpoint_changed':
      return (
        <>
          <Endpoint endpoint={cause.endpoint} />
          {/* Los contratos completos son JSON grandes: solo se muestra qué rutas cambiaron. */}
          <CodeList items={cause.changed} label={t('GUIDES.CAUSE_CHANGED')} />
          <Steps steps={cause.steps} />
        </>
      );
    case 'endpoint_retired':
      return (
        <>
          <Endpoint endpoint={cause.endpoint} />
          <div>{t('GUIDES.CAUSE_RETIRED_AT', { value: formatDateTime(cause.retired_at) })}</div>
          <Steps steps={cause.steps} />
        </>
      );
    case 'front_changed':
      return (
        <>
          <div>
            {t('GUIDES.CAUSE_FRONT_REPO')} <span className="cp-code">{cause.repo || '—'}</span>
          </div>
          <div style={{ display: 'flex', gap: 'var(--cp-sp-4)', flexWrap: 'wrap' }}>
            <span>
              {t('GUIDES.CAUSE_VALIDATED_COMMIT')}{' '}
              <span className="cp-code">{cause.validated_commit.slice(0, 8) || '—'}</span>
            </span>
            <span>
              {t('GUIDES.CAUSE_REPORTED_COMMIT')}{' '}
              <span className="cp-code">{cause.reported_commit.slice(0, 8) || '—'}</span>
            </span>
          </div>
          <CodeList items={cause.files} label={t('GUIDES.CAUSE_FILES')} />
          <CodeList items={cause.files_in_guide} label={t('GUIDES.CAUSE_FILES_IN_GUIDE')} />
          {cause.reason ? (
            <div style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
              {t('GUIDES.CAUSE_REASON')} {cause.reason}
            </div>
          ) : null}
          <div style={SMALL}>
            {t('GUIDES.CAUSE_REPORTED_BY', { by: cause.by || '—', at: formatDateTime(cause.at) })}
          </div>
        </>
      );
    default:
      return null;
  }
}

export function VigenciaCauses({
  causes,
}: {
  causes: readonly VigenciaCause[];
}): React.ReactElement | null {
  const { t } = useTranslation();
  if (causes.length === 0) return null;
  return (
    <ul style={{ margin: 0, padding: 0, display: 'grid', gap: 'var(--cp-sp-3)' }}>
      {causes.map((cause, index) => (
        <li
          key={`${cause.kind}-${index}`}
          style={{
            listStyle: 'none',
            display: 'grid',
            gap: 6,
            padding: 'var(--cp-sp-3)',
            border: '1px solid var(--cp-border-subtle)',
            borderRadius: 'var(--cp-r)',
            fontSize: 12,
            minWidth: 0,
          }}
        >
          <strong>{t(causeLabelKey(cause.kind))}</strong>
          <CauseBody cause={cause} />
        </li>
      ))}
    </ul>
  );
}
