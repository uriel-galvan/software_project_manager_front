/** DUMB — filtros del detalle de la bitácora: persona, herramienta, servicio, resultado, lectura/escritura y fuera de la lista. */
import { useTranslation } from 'react-i18next';
import type { McpAccess, McpOutcome } from '@/types/mcpAdmin';

const OUTCOMES: readonly McpOutcome[] = ['ok', 'error', 'denied'];
const ACCESSES: readonly McpAccess[] = ['read', 'write'];

interface McpActivityFiltersProps {
  services: readonly { slug: string; name: string }[];
  person: string;
  tool: string;
  service: string;
  outcome: McpOutcome | '';
  access: McpAccess | '';
  unlisted: boolean;
  onPerson: (value: string) => void;
  onTool: (value: string) => void;
  onService: (value: string) => void;
  onOutcome: (value: McpOutcome | '') => void;
  onAccess: (value: McpAccess | '') => void;
  onUnlisted: (value: boolean) => void;
}

export function McpActivityFilters(props: McpActivityFiltersProps): React.ReactElement {
  const { t } = useTranslation();
  return (
    <div style={{ display: 'flex', gap: 'var(--cp-sp-3)', alignItems: 'center', flexWrap: 'wrap', padding: '0 16px 12px' }}>
      <input
        className="cp-input"
        style={{ width: 190 }}
        value={props.person}
        placeholder={t('MCP_ADMIN.FILTER_PERSON')}
        aria-label={t('MCP_ADMIN.FILTER_PERSON')}
        onChange={(event) => props.onPerson(event.target.value)}
      />
      <input
        className="cp-input"
        style={{ width: 160 }}
        value={props.tool}
        placeholder={t('MCP_ADMIN.FILTER_TOOL')}
        aria-label={t('MCP_ADMIN.FILTER_TOOL')}
        onChange={(event) => props.onTool(event.target.value)}
      />
      <select
        className="cp-select"
        value={props.service}
        aria-label={t('MCP_ADMIN.FILTER_SERVICE')}
        onChange={(event) => props.onService(event.target.value)}
      >
        <option value="">{t('MCP_ADMIN.ALL_SERVICES')}</option>
        {props.services.map(({ slug, name }) => (
          <option key={slug} value={slug}>{name}</option>
        ))}
      </select>
      <select
        className="cp-select"
        value={props.outcome}
        aria-label={t('MCP_ADMIN.FILTER_OUTCOME')}
        onChange={(event) => props.onOutcome(OUTCOMES.find((value) => value === event.target.value) ?? '')}
      >
        <option value="">{t('MCP_ADMIN.ALL_OUTCOMES')}</option>
        {OUTCOMES.map((value) => (
          <option key={value} value={value}>{t(`MCP_ADMIN.OUTCOME.${value}`)}</option>
        ))}
      </select>
      <select
        className="cp-select"
        value={props.access}
        aria-label={t('MCP_ADMIN.FILTER_ACCESS')}
        onChange={(event) => props.onAccess(ACCESSES.find((value) => value === event.target.value) ?? '')}
      >
        <option value="">{t('MCP_ADMIN.ALL_ACCESS')}</option>
        {ACCESSES.map((value) => (
          <option key={value} value={value}>{t(`MCP_ADMIN.ACCESS.${value}`)}</option>
        ))}
      </select>
      <label style={{ display: 'inline-flex', gap: 6, alignItems: 'center', fontSize: 12 }}>
        <input type="checkbox" checked={props.unlisted} onChange={(event) => props.onUnlisted(event.target.checked)} />
        {t('MCP_ADMIN.ONLY_UNLISTED')}
      </label>
    </div>
  );
}
