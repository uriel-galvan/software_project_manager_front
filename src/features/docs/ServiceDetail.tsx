/**
 * El detalle de un servicio: tendencia, cambios sin atribuir, módulos con su nota de módulo,
 * notas por revisar (con «Confirmar vigente») y lo que sigue pendiente por endpoint.
 * Jerarquía: servicio → módulo → nota → endpoint.
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchDocHistory } from '@/api/docs.api';
import { TableSkeleton } from '@/components/common/Skeleton';
import { useAsync } from '@/hooks/useAsync';
import {
  attentionCount,
  groupReviewByModule,
  isModuleNoteSlug,
  noteTotal,
  notesOf,
  reviewReasonKey,
  shortCommit,
  staleReasonKey,
  unattributedReasonKey,
  unattributedTone,
} from '@/utils/docs';
import { ConfirmNoteModal } from './ConfirmNoteModal';
import { DeepChangeList } from './DeepChangeList';
import { TrendChart } from './TrendChart';
import type {
  DocConfirmResult,
  DocHistory,
  DocModuleRow,
  DocReviewItem,
  DocServiceStatus,
  DocStatus,
  NoteState,
  NoteStates,
} from '@/types/api';

const STATE_ORDER: NoteState[] = ['current', 'unverified', 'orphan'];
const STATE_LABEL: Record<NoteState, string> = {
  current: 'DOCS.NOTE_STATE_CURRENT',
  unverified: 'DOCS.NOTE_STATE_UNVERIFIED',
  orphan: 'DOCS.NOTE_STATE_ORPHAN',
};
const STATE_COLOR: Record<NoteState, string> = {
  current: 'var(--cp-success)',
  unverified: 'var(--cp-warning)',
  orphan: 'var(--cp-text-secondary)',
};
const REVIEW_LIMIT = 15;

const SECTION: React.CSSProperties = { fontWeight: 600, margin: '14px 0 4px' };
const MUTED: React.CSSProperties = { color: 'var(--cp-text-secondary)' };

interface ServiceDetailProps {
  service: string;
  environment: string;
  status: DocStatus | null;
  isLoading: boolean;
  /** ¿Esta sesión puede confirmar notas de este servicio? */
  canConfirm: boolean;
  notify: (text: string, severity: 'success' | 'error' | 'warning') => void;
  /** Se confirmó una nota: la tarjeta relee los números. */
  onChanged: () => void;
}

export function ServiceDetail({
  service,
  environment,
  status,
  isLoading,
  canConfirm,
  notify,
  onChanged,
}: ServiceDetailProps): React.ReactElement {
  const { t } = useTranslation();
  const history = useAsync<DocHistory>(
    (signal) => fetchDocHistory(service, environment, 90, signal),
    [service, environment, status],
  );
  const [confirming, setConfirming] = useState<DocReviewItem | null>(null);

  if (isLoading || !status) return <TableSkeleton rows={2} columns="1fr" />;

  const row: DocServiceStatus | undefined = status.services[0];
  const notes = notesOf(status, service);
  const changed = status.changed ?? [];
  const pending = status.pending ?? [];
  const orphans = status.orphan_notes ?? [];
  const toReview = notes?.to_review ?? [];
  const reviewTotal = notes?.to_review_total ?? toReview.length;
  const unattributed = row?.unattributed;
  const nothing = row ? attentionCount(row) === 0 : true;

  const onConfirmed = (result: DocConfirmResult): void => {
    setConfirming(null);
    notify(t('DOCS.CONFIRM_DONE', { note: result.slug }), 'success');
    if (result.warning) notify(t('DOCS.CONFIRM_WARNING'), 'warning');
    onChanged();
  };

  return (
    <div style={{ padding: '8px 16px 16px', fontSize: 12 }}>
      <h3 style={{ fontSize: 13, marginBottom: 6 }}>{t('DOCS.STATE_DETAIL', { service })}</h3>
      {nothing ? <div style={MUTED}>{t('DOCS.STATE_ALL_GOOD')}</div> : null}

      <div style={SECTION}>{t('DOCS.TREND_TITLE')}</div>
      {history.isLoading ? <TableSkeleton rows={1} columns="1fr" /> : null}
      {history.error ? <div style={MUTED}>{t('DOCS.TREND_ERROR')}</div> : null}
      {history.data ? <TrendChart service={service} points={history.data.points} /> : null}

      {unattributed ? (
        <>
          <div style={SECTION}>{t('DOCS.UNATTR_TITLE')}</div>
          <div style={MUTED}>{t('DOCS.UNATTR_HINT')}</div>
          {unattributed.status === 'unknown' ? (
            <div style={{ marginTop: 4 }}>
              <strong>{t('DOCS.UNATTR_UNKNOWN')}</strong>
              {' — '}
              {t(unattributedReasonKey(unattributed.reason))}
            </div>
          ) : (
            <div style={{ marginTop: 4 }}>
              {unattributedTone(unattributed) === 'ok' ? (
                t('DOCS.UNATTR_NONE')
              ) : (
                <>
                  <strong style={{ color: 'var(--cp-warning)' }}>
                    {t('DOCS.UNATTR_COUNT', {
                      count: unattributed.count,
                      from: shortCommit(unattributed.documented_commit),
                      to: shortCommit(unattributed.head_commit),
                    })}
                  </strong>
                  {unattributed.files.map((file) => (
                    <div key={file} className="cp-code" style={{ padding: '1px 0' }}>
                      {file}
                    </div>
                  ))}
                  {unattributed.truncated ? (
                    <div style={MUTED}>
                      {t('DOCS.UNATTR_MORE', { count: unattributed.count - unattributed.files.length })}
                    </div>
                  ) : null}
                </>
              )}
            </div>
          )}
        </>
      ) : null}

      <div style={SECTION}>{t('DOCS.MODULES_TITLE')}</div>
      <div style={MUTED}>{t('DOCS.MODULES_HINT')}</div>
      {notes ? (
        <>
          <div style={{ marginTop: 4 }}>
            {notes.modules_total > 0
              ? t('DOCS.MODULES_MISSING', { without: notes.modules_without_note, total: notes.modules_total })
              : t('DOCS.MODULES_EMPTY')}
          </div>
          {notes.modules.map((module) => (
            <ModuleBlock key={module.key} module={module} />
          ))}
          {notes.without_module > 0 ? (
            <div style={{ marginTop: 8 }}>
              <NotesLine
                title={t('DOCS.MODULE_NO_MODULE')}
                count={notes.without_module}
                states={notes.without_module_states}
              />
            </div>
          ) : null}
          {Object.keys(notes.other_notes).length > 0 ? (
            <div style={{ ...MUTED, marginTop: 6 }}>
              {t('DOCS.OTHER_NOTES', {
                list: Object.entries(notes.other_notes)
                  .map(([type, count]) => `${type} ${count}`)
                  .join(' · '),
              })}
            </div>
          ) : null}
        </>
      ) : null}

      <div style={SECTION}>{t('DOCS.REVIEW_TITLE', { count: reviewTotal })}</div>
      <div style={MUTED}>{t(reviewTotal === 0 ? 'DOCS.REVIEW_NONE' : 'DOCS.REVIEW_HINT')}</div>
      {reviewTotal > 0 && !canConfirm ? <div style={MUTED}>{t('DOCS.REVIEW_READONLY')}</div> : null}
      {groupReviewByModule(toReview.slice(0, REVIEW_LIMIT)).map((group) => (
        <div key={group.module ?? ''} style={{ marginTop: 6 }}>
          <div style={{ fontWeight: 600 }}>{group.module ?? t('DOCS.MODULE_NO_MODULE')}</div>
          {group.items.map((item) => (
            <ReviewRow
              key={item.slug}
              item={item}
              canConfirm={canConfirm}
              onConfirm={() => setConfirming(item)}
            />
          ))}
        </div>
      ))}
      {reviewTotal > REVIEW_LIMIT ? (
        <div style={MUTED}>{t('DOCS.REVIEW_MORE', { count: reviewTotal - REVIEW_LIMIT })}</div>
      ) : null}

      {changed.length > 0 ? (
        <>
          <div style={SECTION}>{t('DOCS.STATE_STALE_LIST')}</div>
          {changed.map((endpoint) => (
            <div key={endpoint.id} style={{ padding: '3px 0' }}>
              <span className="cp-code">
                {endpoint.method} {endpoint.path}
              </span>
              {' — '}
              {(endpoint.stale_reasons ?? []).map((reason) => t(staleReasonKey(reason))).join(' + ')}
              {endpoint.changed_functions?.length ? (
                <span style={MUTED}>
                  {' · '}
                  {t('DOCS.STATE_FUNCTIONS', { list: endpoint.changed_functions.join(', ') })}
                </span>
              ) : null}
              {endpoint.documented_commit || endpoint.head_commit ? (
                <span style={MUTED}>
                  {' · '}
                  {shortCommit(endpoint.documented_commit)} → {shortCommit(endpoint.head_commit)}
                </span>
              ) : null}
            </div>
          ))}
        </>
      ) : null}

      <DeepChangeList rows={status.noticed ?? []} sectionStyle={SECTION} mutedStyle={MUTED} />

      {pending.length > 0 ? (
        <>
          <div style={SECTION}>{t('DOCS.STATE_PENDING_LIST', { count: row?.pending ?? pending.length })}</div>
          {pending.slice(0, 15).map((endpoint) => (
            <div key={endpoint.id} className="cp-code" style={{ padding: '2px 0' }}>
              {endpoint.method} {endpoint.path}
            </div>
          ))}
          {pending.length > 15 ? (
            <div style={MUTED}>{t('DOCS.STATE_MORE', { count: (row?.pending ?? pending.length) - 15 })}</div>
          ) : null}
        </>
      ) : null}

      {orphans.length > 0 ? (
        <>
          <div style={SECTION}>{t('DOCS.STATE_ORPHAN_LIST')}</div>
          {orphans.map((slug) => (
            <div key={slug} className="cp-code" style={{ padding: '2px 0' }}>
              {slug}
            </div>
          ))}
        </>
      ) : null}

      {confirming ? (
        <ConfirmNoteModal
          service={service}
          item={confirming}
          onClose={() => setConfirming(null)}
          onConfirmed={onConfirmed}
        />
      ) : null}
    </div>
  );
}

function NotesLine({
  title,
  count,
  states,
}: {
  title: string;
  count: number;
  states: NoteStates;
}): React.ReactElement {
  const { t } = useTranslation();
  return (
    <div style={{ display: 'flex', gap: 'var(--cp-sp-4)', flexWrap: 'wrap', padding: '2px 0' }}>
      {title ? <span style={{ fontWeight: 600 }}>{title}</span> : null}
      <span style={MUTED}>{t('DOCS.MODULE_NOTES_COUNT', { count })}</span>
      {STATE_ORDER.filter((state) => states[state] > 0).map((state) => (
        <span key={state} style={{ color: STATE_COLOR[state] }}>
          {states[state]} {t(STATE_LABEL[state])}
        </span>
      ))}
    </div>
  );
}

/** Un módulo: su nota de módulo arriba (o el aviso de que falta; no bloquea nada) y sus notas por estado. */
function ModuleBlock({ module }: { module: DocModuleRow }): React.ReactElement {
  const { t } = useTranslation();
  return (
    <div style={{ marginTop: 8, paddingLeft: 'var(--cp-sp-3)', borderLeft: '2px solid var(--cp-border)' }}>
      <div style={{ display: 'flex', gap: 'var(--cp-sp-3)', alignItems: 'center', flexWrap: 'wrap' }}>
        <span style={{ fontWeight: 600 }}>{module.name}</span>
        {module.module_note ? (
          <span className="cp-tag" title={t('DOCS.MODULE_NOTE')}>
            <span className="cp-code">{module.module_note}</span>
            {module.module_note_state === 'unverified' ? (
              <span style={{ color: 'var(--cp-warning)', marginLeft: 6 }}>{t('DOCS.NOTE_STATE_UNVERIFIED')}</span>
            ) : null}
          </span>
        ) : (
          <span className="cp-tag" style={{ color: 'var(--cp-warning)' }}>
            {t('DOCS.MODULE_NOTE_MISSING')}
          </span>
        )}
      </div>
      <NotesLine title="" count={noteTotal(module.states)} states={module.states} />
    </div>
  );
}

function ReviewRow({
  item,
  canConfirm,
  onConfirm,
}: {
  item: DocReviewItem;
  canConfirm: boolean;
  onConfirm: () => void;
}): React.ReactElement {
  const { t } = useTranslation();
  const endpoints = item.pending_endpoints ?? [];
  return (
    <div style={{ display: 'flex', gap: 'var(--cp-sp-3)', alignItems: 'flex-start', padding: '3px 0 3px 12px' }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <span className="cp-code cp-ellipsis">{item.slug}</span>
        {isModuleNoteSlug(item.slug) ? (
          <span className="cp-tag" style={{ marginLeft: 6 }}>
            {t('DOCS.REVIEW_MODULE_NOTE')}
          </span>
        ) : null}
        {endpoints.map((endpoint) => (
          <div key={endpoint.id} style={MUTED}>
            <span className="cp-code">
              {endpoint.method} {endpoint.path}
            </span>
            {endpoint.reasons.length
              ? ` — ${endpoint.reasons.map((reason) => t(reviewReasonKey(reason))).join(' + ')}`
              : ''}
            {endpoint.changed_functions.length
              ? ` · ${t('DOCS.STATE_FUNCTIONS', { list: endpoint.changed_functions.join(', ') })}`
              : ''}
          </div>
        ))}
      </div>
      {canConfirm ? (
        <button type="button" className="cp-btn cp-btn--ghost" onClick={onConfirm}>
          {t('DOCS.REVIEW_CONFIRM')}
        </button>
      ) : null}
    </div>
  );
}
