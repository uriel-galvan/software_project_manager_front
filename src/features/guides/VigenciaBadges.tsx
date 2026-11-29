/** Insignias de vigencia de una guía publicada: pendiente de revisión y reconfirmada. Complementan al estado. */
import { useTranslation } from 'react-i18next';
import { formatDateTime } from '@/utils/format';
import { causeKinds, causeLabelKey, reconfirmation } from '@/utils/guides';
import { Pill } from './GuideStatusBadge';
import type { Vigencia } from '@/types/api';

/** Las causas legibles separadas por coma: «cambió el contrato de un endpoint, cambió el front». */
export function useCauseText(causes: Vigencia['causes']): string {
  const { t } = useTranslation();
  return causeKinds(causes)
    .map((kind) => t(causeLabelKey(kind)))
    .join(', ');
}

/** Motivo, quién y cuándo de una reconfirmación, para el tooltip y la línea secundaria. */
export function useReconfirmationDetail(vigencia: Vigencia): string {
  const { t } = useTranslation();
  const info = reconfirmation(vigencia);
  if (!info) return '';
  const who = t('GUIDES.RECONFIRMED_DETAIL', { by: info.by || '—', at: formatDateTime(info.at) });
  return info.comment ? `${info.comment}\n${who}` : who;
}

export function VigenciaBadges({ vigencia }: { vigencia: Vigencia }): React.ReactElement | null {
  const { t } = useTranslation();
  const causes = useCauseText(vigencia.causes);
  const detail = useReconfirmationDetail(vigencia);
  const info = reconfirmation(vigencia);

  if (vigencia.state === 'pending_review') {
    return (
      <span title={causes || undefined} style={{ display: 'inline-flex' }}>
        <Pill tone="warn" label={t('GUIDES.PENDING_REVIEW')} />
      </span>
    );
  }
  if (info) {
    return (
      <span title={detail} style={{ display: 'inline-flex' }}>
        <Pill
          tone="info"
          label={info.byAgent ? t('GUIDES.RECONFIRMED_AGENT') : t('GUIDES.RECONFIRMED_BY', { by: info.by })}
        />
      </span>
    );
  }
  return null;
}
