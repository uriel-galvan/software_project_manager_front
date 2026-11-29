/** DUMB — fichas-filtro con conteo y barra de servicio y texto de la pantalla «Guías». */
import { useTranslation } from 'react-i18next';
import { HUB_FILTERS, type HubFilterKey } from '@/utils/guidesIndex';

/** Las fichas que piden la atención de una persona se pintan en aviso cuando no están en cero. */
const ATTENTION_FILTERS: readonly HubFilterKey[] = ['review', 'pending'];

interface HubFilterCardsProps {
  active: HubFilterKey;
  counts: Record<HubFilterKey, number>;
  onChange: (filter: HubFilterKey) => void;
}

export function HubFilterCards({ active, counts, onChange }: HubFilterCardsProps): React.ReactElement {
  const { t } = useTranslation();
  return (
    <div
      role="group"
      aria-label={t('GUIDES_HUB.FILTERS_LABEL')}
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
        gap: 'var(--cp-sp-3)',
        marginBottom: 'var(--cp-sp-4)',
      }}
    >
      {HUB_FILTERS.map((key) => {
        const isActive = key === active;
        const isAttention = ATTENTION_FILTERS.includes(key) && counts[key] > 0;
        return (
          <button
            key={key}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(key)}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              gap: 2,
              padding: '10px var(--cp-sp-4)',
              textAlign: 'left',
              cursor: 'pointer',
              borderRadius: 'var(--cp-r)',
              color: 'var(--cp-text-primary)',
              background: isActive ? 'var(--cp-primary-50)' : 'var(--cp-bg-card)',
              border: `1px solid ${isActive ? 'var(--cp-primary-500)' : 'var(--cp-border)'}`,
              boxShadow: isActive ? 'var(--cp-ring)' : 'none',
            }}
          >
            <span
              className="cp-code"
              style={{
                fontSize: 22,
                fontWeight: 700,
                lineHeight: 1.1,
                color: isAttention ? 'var(--cp-warning)' : 'var(--cp-text-primary)',
              }}
            >
              {counts[key]}
            </span>
            <span style={{ fontSize: 12, fontWeight: 600 }}>
              {t(`GUIDES_HUB.FILTER_${key.toUpperCase()}`)}
            </span>
            <span style={{ fontSize: 11, color: 'var(--cp-text-secondary)' }}>
              {t(`GUIDES_HUB.FILTER_${key.toUpperCase()}_HINT`)}
            </span>
          </button>
        );
      })}
    </div>
  );
}

interface HubToolbarProps {
  services: { slug: string; name: string }[];
  service: string;
  text: string;
  visible: number;
  total: number;
  onService: (slug: string) => void;
  onText: (text: string) => void;
}

export function HubToolbar(props: HubToolbarProps): React.ReactElement {
  const { t } = useTranslation();
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--cp-sp-3)',
        flexWrap: 'wrap',
        padding: '11px var(--cp-sp-4)',
        borderBottom: '1px solid var(--cp-border-subtle)',
      }}
    >
      <select
        className="cp-select"
        value={props.service}
        aria-label={t('GUIDES_HUB.SERVICE_FILTER')}
        onChange={(event) => props.onService(event.target.value)}
      >
        <option value="">{t('GUIDES_HUB.SERVICE_ALL')}</option>
        {props.services.map((service) => (
          <option key={service.slug} value={service.slug}>
            {service.name}
          </option>
        ))}
      </select>
      <input
        className="cp-input"
        style={{ width: 240 }}
        value={props.text}
        placeholder={t('GUIDES_HUB.SEARCH_PLACEHOLDER')}
        aria-label={t('GUIDES_HUB.SEARCH_PLACEHOLDER')}
        onChange={(event) => props.onText(event.target.value)}
      />
      <span style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--cp-text-secondary)' }}>
        {t('GUIDES_HUB.COUNT_LABEL', { visible: props.visible, total: props.total })}
      </span>
    </div>
  );
}
