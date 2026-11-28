import { useTranslation } from 'react-i18next';
import { statusBadge, type BadgeTone } from '@/utils/guides';

const TONES: Record<BadgeTone | 'warn', { fg: string; bg: string; border: string }> = {
  ok: { fg: 'var(--cp-success)', bg: 'var(--cp-success-surface)', border: 'var(--cp-success-border)' },
  info: { fg: 'var(--cp-info-dark)', bg: 'var(--cp-info-surface)', border: 'var(--cp-info-border)' },
  warn: { fg: 'var(--cp-warning)', bg: 'var(--cp-warning-surface)', border: 'var(--cp-warning-border)' },
  muted: { fg: 'var(--cp-text-secondary)', bg: 'var(--cp-n-100)', border: 'var(--cp-border)' },
};

interface PillProps {
  label: string;
  tone: BadgeTone | 'warn';
}

/** Píldora de color con texto: el significado nunca depende solo del color. */
export function Pill({ label, tone }: PillProps): React.ReactElement {
  const colors = TONES[tone];
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '1px 8px',
        borderRadius: 999,
        fontSize: 11,
        fontWeight: 600,
        whiteSpace: 'nowrap',
        color: colors.fg,
        background: colors.bg,
        border: `1px solid ${colors.border}`,
      }}
    >
      {label}
    </span>
  );
}

export function GuideStatusBadge({ status }: { status: string }): React.ReactElement {
  const { t } = useTranslation();
  const badge = statusBadge(status);
  return <Pill label={badge.labelKey ? t(badge.labelKey) : status} tone={badge.tone} />;
}
