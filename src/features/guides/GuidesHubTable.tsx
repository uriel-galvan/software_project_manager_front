/** DUMB — tabla de la pantalla «Guías»: una fila por guía, de cualquier servicio. */
import { useTranslation } from 'react-i18next';
import { formatDateTime, relativeParts } from '@/utils/format';
import { hasPendingDraft } from '@/utils/guides';
import { GuideStatusBadge, Pill } from './GuideStatusBadge';
import { VigenciaBadges } from './VigenciaBadges';
import type { GuideSummary } from '@/types/api';

/** Servicio, guía, estado, borrador, plantilla, actualización (sin espacios en `minmax`: el skeleton cuenta columnas por espacios). */
export const HUB_COLUMNS = 'minmax(0,1fr) minmax(0,2fr) 170px 160px minmax(0,1fr) 100px';

/** Debajo de este ancho la tabla se desplaza en horizontal en vez de aplastar las columnas. */
export const HUB_MIN_WIDTH = 820;

interface HubLinkProps {
  href: string;
  title?: string;
  onNavigate: () => void;
  children: React.ReactNode;
}

/**
 * Enlace real (se puede abrir en otra pestaña) que en un clic normal navega sin recargar y no
 * dispara el clic de la fila.
 */
function HubLink({ href, title, onNavigate, children }: HubLinkProps): React.ReactElement {
  return (
    <a
      href={href}
      title={title}
      onClick={(event) => {
        event.stopPropagation();
        const isPlain = event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey;
        if (!isPlain) return;
        event.preventDefault();
        onNavigate();
      }}
    >
      {children}
    </a>
  );
}

interface GuidesHubTableProps {
  guides: GuideSummary[];
  nameOf: (service: string) => string;
  /** Hash de la ficha de la guía y de las guías de un servicio (con el entorno ya puesto). */
  guideHref: (guide: GuideSummary) => string;
  serviceHref: (service: string) => string;
  onOpenGuide: (guide: GuideSummary) => void;
  onOpenService: (service: string) => void;
}

export function GuidesHubTable(props: GuidesHubTableProps): React.ReactElement {
  const { t } = useTranslation();
  return (
    <>
      <div className="cp-thead" style={{ gridTemplateColumns: HUB_COLUMNS, gap: 'var(--cp-sp-3)' }}>
        <span>{t('GUIDES_HUB.COL_SERVICE')}</span>
        <span>{t('GUIDES_HUB.COL_GUIDE')}</span>
        <span>{t('GUIDES_HUB.COL_STATUS')}</span>
        <span>{t('GUIDES_HUB.COL_DRAFT')}</span>
        <span>{t('GUIDES_HUB.COL_TEMPLATE')}</span>
        <span>{t('GUIDES_HUB.COL_UPDATED')}</span>
      </div>
      {props.guides.map((guide) => (
        <div
          key={guide.id}
          className="cp-trow cp-trow--clickable"
          style={{ gridTemplateColumns: HUB_COLUMNS, gap: 'var(--cp-sp-3)', fontSize: 12 }}
          onClick={() => props.onOpenGuide(guide)}
        >
          <span className="cp-ellipsis" style={{ fontWeight: 600 }}>
            <HubLink
              href={props.serviceHref(guide.service)}
              title={t('GUIDES_HUB.OPEN_SERVICE_GUIDES', { name: props.nameOf(guide.service) })}
              onNavigate={() => props.onOpenService(guide.service)}
            >
              {props.nameOf(guide.service)}
            </HubLink>
          </span>
          <span style={{ minWidth: 0 }}>
            <strong className="cp-ellipsis" style={{ display: 'block' }}>
              <HubLink href={props.guideHref(guide)} onNavigate={() => props.onOpenGuide(guide)}>
                {guide.title || guide.slug}
              </HubLink>
            </strong>
            <span
              className="cp-code cp-ellipsis"
              style={{ display: 'block', color: 'var(--cp-text-secondary)' }}
            >
              {guide.slug}
            </span>
          </span>
          <span style={{ display: 'flex', gap: 4, alignItems: 'center', flexWrap: 'wrap' }}>
            <GuideStatusBadge status={guide.status} />
            <VigenciaBadges vigencia={guide.vigencia} />
          </span>
          <span>
            {hasPendingDraft(guide) ? (
              <Pill
                tone={guide.draft_valid ? 'info' : 'warn'}
                label={t(
                  guide.draft_valid ? 'GUIDES_HUB.DRAFT_TO_PUBLISH' : 'GUIDES_HUB.DRAFT_INVALID',
                  { number: guide.draft_revision },
                )}
              />
            ) : (
              <span style={{ color: 'var(--cp-text-muted)' }}>—</span>
            )}
          </span>
          <span className="cp-ellipsis" title={guide.template ?? undefined}>
            {guide.template ?? '—'}
          </span>
          <span style={{ color: 'var(--cp-text-secondary)' }} title={formatDateTime(guide.updated_at)}>
            <Relative iso={guide.updated_at} />
          </span>
        </div>
      ))}
    </>
  );
}

function Relative({ iso }: { iso: string }): React.ReactElement {
  const { t } = useTranslation();
  const parts = relativeParts(iso);
  return <>{t(parts.key, { count: parts.count })}</>;
}
