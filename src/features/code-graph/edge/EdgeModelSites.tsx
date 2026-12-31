/** DUMB — dónde nacen las FK entre modelos y las dependencias de migración de esta dependencia (`archivo:línea`, sin adivinar). */
import { useTranslation } from 'react-i18next';
import type { EdgeDetail } from '@/types/codeEdgeDetail';
import { splitPath } from './edgeModel';
import { groupModelSamples } from './modelSamples';

interface EdgeModelSitesProps {
  detail: EdgeDetail;
  onCopyPath: (path: string) => void;
}

interface BlockProps {
  testId: string;
  title: string;
  help: string;
  samples: readonly string[];
  onCopyPath: (path: string) => void;
}

function Block({ testId, title, help, samples, onCopyPath }: BlockProps): React.ReactElement | null {
  if (samples.length === 0) return null;
  return (
    <section className="cg-ewhere" aria-label={title} data-testid={testId}>
      <h3>{title}</h3>
      <p className="cg-muted">{help}</p>
      {groupModelSamples(samples).map((group) => {
        const { name, dir } = splitPath(group.file);
        return (
          <article key={group.file} className="cg-efile">
            <header className="cg-efile-head">
              <span className="cp-code cg-efile-name">{name}</span>
              <span className="cg-muted cg-efile-dir">{dir}</span>
            </header>
            <ul className="cg-emodel">
              {group.rows.map((row) => (
                <li key={`${row.path}:${row.what}`}>
                  <button type="button" className="cp-code cg-emodel-where" onClick={() => onCopyPath(row.path)}>
                    {row.line === null ? name : `${name}:${row.line}`}
                  </button>
                  <span className="cp-code cg-emodel-what">{row.what}</span>
                </li>
              ))}
            </ul>
          </article>
        );
      })}
    </section>
  );
}

export function EdgeModelSites({ detail, onCopyPath }: EdgeModelSitesProps): React.ReactElement {
  const { t } = useTranslation();
  const names = { source: detail.source, target: detail.target };
  return (
    <>
      <Block testId="edge-relations" title={t('UX.EDGE_RELATIONS', { total: detail.relationSamples.length })}
        help={t('UX.EDGE_RELATIONS_HELP', names)} samples={detail.relationSamples} onCopyPath={onCopyPath} />
      <Block testId="edge-migrations" title={t('UX.EDGE_MIGRATIONS', { total: detail.migrationSamples.length })}
        help={t('UX.EDGE_MIGRATIONS_HELP', names)} samples={detail.migrationSamples} onCopyPath={onCopyPath} />
    </>
  );
}
