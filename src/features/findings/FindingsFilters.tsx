/** DUMB — filtros de la lista de hallazgos: servicio, origen, tipo y búsqueda. */
import { useTranslation } from 'react-i18next';
import type { FindingOrigin } from '@/types/findings';

const ORIGINS: readonly FindingOrigin[] = ['mcp', 'pipeline'];

interface FindingsFiltersProps {
  services: readonly { slug: string; name: string }[];
  kinds: readonly string[];
  service: string;
  origin: FindingOrigin | '';
  kind: string;
  query: string;
  onService: (value: string) => void;
  onOrigin: (value: FindingOrigin | '') => void;
  onKind: (value: string) => void;
  onQuery: (value: string) => void;
}

export function FindingsFilters(props: FindingsFiltersProps): React.ReactElement {
  const { t } = useTranslation();
  return (
    <div style={{ display: 'flex', gap: 'var(--cp-sp-3)', alignItems: 'center', flexWrap: 'wrap', padding: '0 16px 12px' }}>
      <select
        className="cp-select"
        value={props.service}
        aria-label={t('FINDINGS.FILTER_SERVICE')}
        onChange={(event) => props.onService(event.target.value)}
      >
        <option value="">{t('FINDINGS.ALL_SERVICES')}</option>
        {props.services.map(({ slug, name }) => (
          <option key={slug} value={slug}>{name}</option>
        ))}
      </select>
      <select
        className="cp-select"
        value={props.origin}
        aria-label={t('FINDINGS.FILTER_ORIGIN')}
        onChange={(event) => props.onOrigin(ORIGINS.find((origin) => origin === event.target.value) ?? '')}
      >
        <option value="">{t('FINDINGS.ALL_ORIGINS')}</option>
        {ORIGINS.map((origin) => (
          <option key={origin} value={origin}>{t(`FINDINGS.ORIGIN.${origin}`)}</option>
        ))}
      </select>
      <select
        className="cp-select"
        value={props.kind}
        aria-label={t('FINDINGS.FILTER_KIND')}
        onChange={(event) => props.onKind(event.target.value)}
      >
        <option value="">{t('FINDINGS.ALL_KINDS')}</option>
        {props.kinds.map((kind) => (
          <option key={kind} value={kind}>{t(`FINDINGS.KIND.${kind}`, { defaultValue: kind })}</option>
        ))}
      </select>
      <input
        className="cp-input"
        style={{ width: 220 }}
        value={props.query}
        placeholder={t('FINDINGS.SEARCH')}
        aria-label={t('FINDINGS.SEARCH')}
        onChange={(event) => props.onQuery(event.target.value)}
      />
    </div>
  );
}
