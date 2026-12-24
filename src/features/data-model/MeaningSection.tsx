/** DUMB — «Significado» del módulo: la nota `datos` (texto, entidades y relaciones declaradas). */
import { useTranslation } from 'react-i18next';
import { MarkdownView } from '@/features/notes/MarkdownView';
import type { ModuleMeaning } from '@/types/datamodel';
import { unresolvedDeclared } from '@/utils/datamodelSignals';

const NO_LINKS: never[] = [];
const noteHref = (): string => '#';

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
      {meaning.body.trim() ? <div className="dm-meaning"><MarkdownView source={meaning.body} links={NO_LINKS} noteHref={noteHref} /></div> : null}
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
