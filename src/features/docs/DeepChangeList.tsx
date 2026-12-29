/**
 * DUMB — endpoints cuya nota sigue validada aunque cambió código lejano de su ruta (aviso `code:deep`, fase E del
 * detector de cambios): se ven para que alguien decida si vale la pena releerla, pero no bajan el avance.
 */
import { useTranslation } from 'react-i18next';
import type { DocStatusRow } from '@/types/api';

interface DeepChangeListProps {
  rows: DocStatusRow[];
  sectionStyle: React.CSSProperties;
  mutedStyle: React.CSSProperties;
}

export function DeepChangeList({ rows, sectionStyle, mutedStyle }: DeepChangeListProps): React.ReactElement | null {
  const { t } = useTranslation();
  if (rows.length === 0) return null;
  return (
    <>
      <div style={sectionStyle} data-testid="docs-deep-changes">{t('DOCS.STATE_DEEP_LIST')}</div>
      <div style={mutedStyle}>{t('DOCS.STATE_DEEP_HELP')}</div>
      {rows.map((endpoint) => (
        <div key={endpoint.id} style={{ padding: '3px 0' }}>
          <span className="cp-code">
            {endpoint.method} {endpoint.path}
          </span>
          {endpoint.notice_functions?.length ? (
            <span style={mutedStyle}>
              {' · '}
              {t('DOCS.STATE_FUNCTIONS', { list: endpoint.notice_functions.join(', ') })}
            </span>
          ) : null}
        </div>
      ))}
    </>
  );
}
