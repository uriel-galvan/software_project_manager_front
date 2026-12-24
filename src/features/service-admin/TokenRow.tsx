import { useTranslation } from 'react-i18next';
import { formatDateTime } from '@/utils/format';
import { RowAction } from './AdminCard';
import type { ServiceToken } from '@/types/api';

export const TOKEN_COLUMNS = '110px 1fr 150px 110px 120px 230px';

interface TokenRowProps {
  token: ServiceToken;
  lastUsed: string;
  isBusy: boolean;
  onReveal: () => void;
  onEdit: () => void;
  onRotate: () => void;
  onRevoke: () => void;
}

export function TokenRow({
  token, lastUsed, isBusy, onReveal, onEdit, onRotate, onRevoke,
}: TokenRowProps): React.ReactElement {
  const { t } = useTranslation();
  return (
    <div
      className="cp-trow"
      style={{
        gridTemplateColumns: TOKEN_COLUMNS,
        opacity: token.is_active ? 1 : 0.55,
      }}
    >
      <div>
        <span className="cp-tag">{token.regd4_environment}</span>
      </div>
      <div className="cp-ellipsis">{token.regd4_label || '—'}</div>
      <div className="cp-code" style={{ color: 'var(--cp-text-secondary)' }}>
        {formatDateTime(token.regd4_created_at)}
      </div>
      <div style={{ color: 'var(--cp-text-secondary)' }}>
        {lastUsed}
      </div>
      <div style={{ display: 'flex', gap: 'var(--cp-sp-2)', flexWrap: 'wrap' }}>
        <span
          className="cp-tag"
          style={
            token.is_active
              ? { background: 'var(--cp-success-surface)', color: 'var(--cp-success)' }
              : undefined
          }
        >
          {t(token.is_active ? 'ADMIN.STATUS_ACTIVE' : 'ADMIN.STATUS_REVOKED')}
        </span>
        {token.is_active && !token.is_recoverable ? (
          <span
            className="cp-tag"
            title={t('ADMIN.NOT_RECOVERABLE_HINT')}
            style={{ background: 'var(--cp-warning-surface)' }}
          >
            {t('ADMIN.NOT_RECOVERABLE')}
          </span>
        ) : null}
        {token.is_active && token.regd4_last_rejected_at ? (
          <span
            className="cp-tag"
            title={t('ADMIN.REJECTING_HINT', {
              date: formatDateTime(token.regd4_last_rejected_at),
              reason: token.regd4_last_rejection,
            })}
            style={{ background: 'var(--cp-error-surface)', color: 'var(--cp-error)' }}
          >
            {t('ADMIN.REJECTING')}
          </span>
        ) : null}
      </div>
      <div style={{ display: 'flex', gap: 'var(--cp-sp-3)', justifyContent: 'flex-end' }}>
        {token.is_active ? (
          <>
            {token.is_recoverable ? (
              <>
                <RowAction label={t('ADMIN.REVEAL')} disabled={isBusy} onClick={onReveal} />
                <RowAction label={t('ADMIN.EDIT')} disabled={isBusy} onClick={onEdit} />
              </>
            ) : null}
            <RowAction
              label={t('ADMIN.ROTATE')}
              disabled={isBusy}
              onClick={onRotate}
            />
            {token.is_recoverable ? (
              <RowAction label={t('ADMIN.REVOKE')} danger disabled={isBusy} onClick={onRevoke} />
            ) : null}
          </>
        ) : null}
      </div>
    </div>
  );
}
