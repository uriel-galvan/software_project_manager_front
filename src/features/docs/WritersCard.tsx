/** Los escritores del MCP: quién puede entregar documentación y dónde. */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ApiError } from '@/api/client';
import { fetchWriters, revokeWriter, rotateWriter } from '@/api/docs.api';
import { EmptyState } from '@/components/common/EmptyState';
import { Modal } from '@/components/common/Modal';
import { TableSkeleton } from '@/components/common/Skeleton';
import { useAsync } from '@/hooks/useAsync';
import { formatDate } from '@/utils/format';
import { TokenSecretModal } from './TokenSecretModal';
import { WriterFormModal } from './WriterFormModal';
import type { McpWriter, McpWriterSecret, ServiceSummary } from '@/types/api';
import type { SnackbarSeverity } from '@/types/ui';

const COLUMNS = '1.1fr 1.4fr 1fr 110px 90px 210px';

type Pending = { kind: 'rotate' | 'revoke'; writer: McpWriter };

interface WritersCardProps {
  /** Los servicios que esta sesión puede administrar. */
  services: ServiceSummary[];
  /** URL con la que un cliente MCP llega al hub (para el comando de conexión). */
  hubUrl: string;
  notify: (text: string, severity: SnackbarSeverity) => void;
}

export function WritersCard({ services, hubUrl, notify }: WritersCardProps): React.ReactElement {
  const { t } = useTranslation();
  const [includeRevoked, setIncludeRevoked] = useState<boolean>(false);
  const writers = useAsync<McpWriter[]>(
    (signal) => fetchWriters(includeRevoked, signal),
    [includeRevoked],
  );

  const [form, setForm] = useState<{ writer?: McpWriter } | null>(null);
  const [secret, setSecret] = useState<McpWriterSecret | null>(null);
  const [pending, setPending] = useState<Pending | null>(null);
  const [isBusy, setIsBusy] = useState<boolean>(false);

  const fail = (cause: unknown): void =>
    notify(cause instanceof ApiError ? cause.message : String(cause), 'error');

  const confirm = (): void => {
    if (!pending) return;
    setIsBusy(true);
    const { kind, writer } = pending;
    const run =
      kind === 'rotate'
        ? rotateWriter(writer.regd16_index).then((rotated) => setSecret(rotated))
        : revokeWriter(writer.regd16_index).then(() => notify(t('DOCS.REVOKED_OK'), 'success'));
    run
      .then(() => writers.reload())
      .catch(fail)
      .finally(() => {
        setIsBusy(false);
        setPending(null);
      });
  };

  const onSaved = (saved: McpWriter | McpWriterSecret): void => {
    setForm(null);
    writers.reload();
    if ('token' in saved) setSecret(saved);
    else notify(t('DOCS.SAVED_OK'), 'success');
  };

  return (
    <section className="cp-card" style={{ marginTop: 'var(--cp-sp-5)' }}>
      <div className="cp-card-head">
        <h2 style={{ fontSize: 14 }}>{t('DOCS.WRITERS_TITLE')}</h2>
        <span style={{ fontSize: 'var(--cp-fs-small)', color: 'var(--cp-text-secondary)' }}>
          {t('DOCS.WRITERS_HINT')}
        </span>
        <label style={{ marginLeft: 'auto', fontSize: 'var(--cp-fs-small)', display: 'flex', gap: 6, alignItems: 'center' }}>
          <input
            type="checkbox"
            checked={includeRevoked}
            onChange={(event) => setIncludeRevoked(event.target.checked)}
          />
          {t('DOCS.SHOW_REVOKED')}
        </label>
        <button
          type="button"
          className="cp-btn cp-btn--primary"
          disabled={services.length === 0}
          onClick={() => setForm({})}
        >
          {t('DOCS.WRITER_NEW')}
        </button>
      </div>

      <div className="cp-thead" style={{ gridTemplateColumns: COLUMNS, gap: 'var(--cp-sp-3)' }}>
        <span>{t('DOCS.WRITER_NAME')}</span>
        <span>{t('DOCS.WRITER_SERVICES')}</span>
        <span>{t('DOCS.COL_REGISTERED')}</span>
        <span>{t('DOCS.COL_LAST_USE')}</span>
        <span>{t('DOCS.COL_STATUS')}</span>
        <span />
      </div>

      {writers.isLoading ? <TableSkeleton rows={3} columns={COLUMNS} /> : null}
      {!writers.isLoading && writers.error ? (
        <EmptyState compact icon="lock" title={t('DOCS.WRITERS_FORBIDDEN')} body={writers.error.message} />
      ) : null}
      {!writers.isLoading && !writers.error && (writers.data ?? []).length === 0 ? (
        <EmptyState compact icon="group_off" title={t('DOCS.WRITERS_EMPTY')} body={t('DOCS.WRITERS_EMPTY_BODY')} />
      ) : null}

      {(writers.data ?? []).map((writer) => (
        <div
          key={writer.regd16_index}
          className="cp-trow"
          style={{
            gridTemplateColumns: COLUMNS,
            gap: 'var(--cp-sp-3)',
            fontSize: 12,
            opacity: writer.is_active ? 1 : 0.55,
          }}
        >
          <span>
            <strong>{writer.regd16_name}</strong>
            {writer.regd16_github_login ? (
              <span className="cp-code" style={{ color: 'var(--cp-text-secondary)' }}>
                {' '}
                @{writer.regd16_github_login}
              </span>
            ) : null}
          </span>
          <span style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
            {writer.services.map((slug) => (
              <span key={slug} className="cp-tag cp-code" title={t('DOCS.WRITER_LEVEL.write')}>
                {slug}
              </span>
            ))}
            {writer.read_services.map((slug) => (
              <span key={slug} className="cp-tag cp-code" title={t('DOCS.WRITER_LEVEL.read')}>
                {slug} · {t('DOCS.WRITER_LEVEL_SHORT_READ')}
              </span>
            ))}
          </span>
          <span style={{ color: 'var(--cp-text-secondary)' }}>
            {writer.regd16_created_by || '—'} · {formatDate(writer.regd16_created_at)}
          </span>
          <span>{writer.regd16_last_used_at ? formatDate(writer.regd16_last_used_at) : t('COMMON.REL_NEVER')}</span>
          <span style={{ fontWeight: 600, color: writer.is_active ? 'var(--cp-success)' : 'var(--cp-text-muted)' }}>
            {t(writer.is_active ? 'DOCS.ACTIVE' : 'DOCS.REVOKED')}
          </span>
          <span style={{ display: 'flex', gap: 'var(--cp-sp-2)', justifyContent: 'flex-end' }}>
            {writer.is_active ? (
              <>
                <button type="button" className="cp-btn cp-btn--ghost" onClick={() => setForm({ writer })}>
                  {t('DOCS.EDIT')}
                </button>
                <button type="button" className="cp-btn cp-btn--ghost" onClick={() => setPending({ kind: 'rotate', writer })}>
                  {t('DOCS.ROTATE')}
                </button>
                <button type="button" className="cp-btn cp-btn--ghost" onClick={() => setPending({ kind: 'revoke', writer })}>
                  {t('DOCS.REVOKE')}
                </button>
              </>
            ) : null}
          </span>
        </div>
      ))}

      {form ? (
        <WriterFormModal
          writer={form.writer}
          services={services}
          onClose={() => setForm(null)}
          onSaved={onSaved}
        />
      ) : null}

      {secret ? (
        <TokenSecretModal
          writerName={secret.regd16_name}
          token={secret.token}
          hubUrl={hubUrl}
          onClose={() => setSecret(null)}
        />
      ) : null}

      {pending ? (
        <Modal
          size="sm"
          onClose={() => setPending(null)}
          header={
            <div style={{ fontSize: 14, fontWeight: 600 }}>
              {t(pending.kind === 'rotate' ? 'DOCS.ROTATE_TITLE' : 'DOCS.REVOKE_TITLE', {
                name: pending.writer.regd16_name,
              })}
            </div>
          }
          footer={
            <>
              <button type="button" className="cp-btn cp-btn--ghost" onClick={() => setPending(null)}>
                {t('DOCS.CANCEL')}
              </button>
              <button
                type="button"
                className="cp-btn cp-btn--primary"
                style={{ marginLeft: 'auto' }}
                disabled={isBusy}
                onClick={confirm}
              >
                {t(pending.kind === 'rotate' ? 'DOCS.ROTATE' : 'DOCS.REVOKE')}
              </button>
            </>
          }
        >
          <p style={{ fontSize: 12 }}>
            {t(pending.kind === 'rotate' ? 'DOCS.ROTATE_BODY' : 'DOCS.REVOKE_BODY')}
          </p>
        </Modal>
      ) : null}
    </section>
  );
}
