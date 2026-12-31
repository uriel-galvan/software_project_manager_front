/** DUMB — «Significado» del módulo: la nota `datos` (texto, entidades y relaciones declaradas). */
import { useTranslation } from 'react-i18next';
import { NoteReader } from '@/features/notes/NoteReader';
import type { NoteDetail } from '@/types/notes';
import type { ModuleMeaning } from '@/types/datamodel';
import { unresolvedDeclared } from '@/utils/datamodelSignals';

const noteHref = (): string => '#';

/** La nota `datos` como nota para el lector unificado (sin enlaces a otras notas: este texto no los trae). */
function asNote(meaning: ModuleMeaning): NoteDetail {
  return {
    slug: meaning.slug, title: meaning.title, type: 'datos', service: null, module: '', status: '', obsolete: false, reviewed: true,
    updated_at: '', tags: [], aliases: [], source_files: [], routes: [], methods: [], view_exists_in_ast: null, endpoint_ids: [],
    links: [], body: meaning.body,
  };
}

export function MeaningSection({ meaning }: { meaning: ModuleMeaning | null }): React.ReactElement {
  const { t } = useTranslation();
  if (meaning === null) {
    return (
      <section className="cp-card dm-panel" aria-label={t('DATAMODEL.MEANING')}>
        <h2>{t('DATAMODEL.MEANING')}</h2>
        <p className="dm-muted">{t('DATAMODEL.MEANING_EMPTY')}</p>
      </section>
    );
  }
  const unresolved = unresolvedDeclared(meaning);
  return (
    <section className="cp-card dm-panel" aria-label={t('DATAMODEL.MEANING')}>
      <h2>{t('DATAMODEL.MEANING')}</h2>
      <p className="dm-muted">
        {t('DATAMODEL.MEANING_SOURCE')} <span className="cp-code">{meaning.slug}</span>
      </p>
      {meaning.body.trim() ? <div className="dm-meaning"><NoteReader note={asNote(meaning)} noteHref={noteHref} showTitle={false} testId="data-meaning-note" /></div> : null}
      {meaning.models.length > 0 ? (
        <>
          <h3>{t('DATAMODEL.MEANING_ENTITIES')}</h3>
          <ul className="dm-list">
            {meaning.models.map((ref) => (
              <li key={ref.label}>
                <span className="cp-code">{ref.label}</span>
                {ref.in_inventory ? null : <span className="cp-tag dm-scope dm-scope--unresolved">{t('DATAMODEL.NOT_IN_INVENTORY')}</span>}
              </li>
            ))}
          </ul>
        </>
      ) : null}
      {meaning.declared_links.length > 0 ? (
        <>
          <h3>{t('DATAMODEL.DECLARED_LINKS')}</h3>
          <p className="dm-muted">{t('DATAMODEL.DECLARED_NOTE')}{unresolved > 0 ? ` ${t('DATAMODEL.DECLARED_UNRESOLVED', { count: unresolved })}` : ''}</p>
          <div className="dm-scroll">
            <table className="dm-table">
              <thead>
                <tr>
                  <th scope="col">{t('DATAMODEL.LINK_KIND')}</th>
                  <th scope="col">{t('DATAMODEL.LINK_TARGET')}</th>
                  <th scope="col">{t('DATAMODEL.LINK_STATE')}</th>
                  <th scope="col">{t('DATAMODEL.LINK_NOTE')}</th>
                </tr>
              </thead>
              <tbody>
                {meaning.declared_links.map((link, index) => (
                  <tr key={index}>
                    <td>{t(`DATAMODEL.LINK.${link.kind}`, { defaultValue: link.kind })}</td>
                    <td className="cp-code">{link.to}</td>
                    <td>
                      <span className={`cp-tag dm-scope dm-scope--${link.resolved ? 'local' : 'unresolved'}`}>
                        {link.resolved ? t('DATAMODEL.LINK_RESOLVED') : t('DATAMODEL.LINK_UNRESOLVED')}
                      </span>
                    </td>
                    <td>{link.note || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : null}
    </section>
  );
}
