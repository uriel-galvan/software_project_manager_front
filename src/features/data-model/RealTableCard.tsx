/** SMART — «En la base real»: la tabla del modelo tal como está en cada base capturada y en qué difiere del código. */
import { useTranslation } from 'react-i18next';
import { fetchModelReal } from '@/api/datamodel.api';
import { useCachedAsync } from '@/hooks/useCachedAsync';
import type { RealTable } from '@/types/datamodel';

interface RealTableCardProps {
  slug: string;
  label: string;
}

const DIFFS = [
  ['only_in_db', 'DATAMODEL.REAL_ONLY_DB'],
  ['only_in_code', 'DATAMODEL.REAL_ONLY_CODE'],
  ['fk_only_in_db', 'DATAMODEL.REAL_FK_ONLY_DB'],
  ['fk_only_in_code', 'DATAMODEL.REAL_FK_ONLY_CODE'],
] as const;

function RealTableView({ real }: { real: RealTable }): React.ReactElement {
  const { t } = useTranslation();
  const diffs = DIFFS.filter(([key]) => real[key].length > 0);
  const missing = new Set(real.only_in_db);
  return (
    <div className="dm-real">
      <p className="dm-muted">
        <span className="cp-code">{real.database}</span> · {t('DATAMODEL.REAL_COLUMNS', { count: real.columns.length })}
        {real.estimated_rows ? ` · ${t('DATAMODEL.REAL_ROWS', { count: real.estimated_rows })}` : ''}
      </p>
      {diffs.length === 0 ? <p className="dm-real-ok">{t('DATAMODEL.REAL_MATCH')}</p> : (
        <ul className="dm-real-diffs">
          {diffs.map(([key, text]) => (
            <li key={key}><strong>{t(text)}</strong> <span className="cp-code">{real[key].join(', ')}</span></li>
          ))}
        </ul>
      )}
      <details>
        <summary>{t('DATAMODEL.REAL_SHOW_COLUMNS')}</summary>
        <ul className="dm-schema">
          {real.columns.map((column) => (
            <li key={column.name} className="dm-schema-row">
              <span className="dm-schema-mark">{missing.has(column.name) ? '≠' : ''}</span>
              <span className="dm-schema-name"><span className="cp-code">{column.name}</span></span>
              <span className="dm-schema-type">
                <span className="dm-muted">{column.type}</span>
                {column.not_null ? <span className="dm-chip">{t('DATAMODEL.REAL_NOT_NULL')}</span> : null}
                {column.default ? <span className="dm-chip">{t('DATAMODEL.DEFAULT_CHIP', { value: column.default })}</span> : null}
              </span>
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}

export function RealTableCard({ slug, label }: RealTableCardProps): React.ReactElement | null {
  const { t } = useTranslation();
  const state = useCachedAsync(`${slug}/real/${label}`, (signal) => fetchModelReal(slug, label, signal));
  // Sin captura de esa tabla no se muestra nada: una base sin leer no es un hallazgo.
  if (state.isLoading || state.error || !state.data || state.data.databases.length === 0) return null;
  return (
    <section className="dm-wb-card" aria-label={t('DATAMODEL.REAL_TITLE')}>
      <h3>{t('DATAMODEL.REAL_TITLE')}</h3>
      {state.data.databases.map((real) => <RealTableView key={real.database} real={real} />)}
    </section>
  );
}
