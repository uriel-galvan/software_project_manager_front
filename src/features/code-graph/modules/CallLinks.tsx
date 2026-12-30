/** DUMB — una lista de símbolos que llaman (o a los que llama) uno; cada uno se abre, y los que salen del módulo se marcan. */
import { useTranslation } from 'react-i18next';
import type { SymbolLink } from '@/types/codeModule';

interface CallLinksProps {
  title: string;
  emptyText: string;
  links: readonly SymbolLink[];
  total: number;
  testId: string;
  onOpen: (link: SymbolLink) => void;
}

export function CallLinks({ title, emptyText, links, total, testId, onOpen }: CallLinksProps): React.ReactElement {
  const { t } = useTranslation();
  return (
    <section className="cg-calls" aria-label={title} data-testid={testId}>
      <h4>{title} <span className="cg-muted">({total})</span></h4>
      {links.length === 0 ? (
        <p className="cg-muted">{emptyText}</p>
      ) : (
        <ul className="cg-call-list">
          {links.map((link) => (
            <li key={`${link.file}::${link.qualname}`}>
              <button type="button" className="cg-link cp-code" onClick={() => onOpen(link)}
                title={t('UX.MOD_SYM_OPEN', { name: link.qualname })}>
                {link.qualname}
              </button>
              {link.crossesModule ? (
                <span className="cg-chip cg-chip--cycle" title={link.module}>{t('UX.MOD_SYM_CROSSES')}: {link.module}</span>
              ) : null}
              <span className="cg-muted cp-code">
                {link.callFile}:{link.lines.length > 0 ? link.lines.join(', ') : link.line}
                {' · '}{t('UX.MOD_SYM_TIMES', { count: link.count })}
              </span>
              {link.doc ? <span className="cg-muted">{link.doc}</span> : null}
            </li>
          ))}
        </ul>
      )}
      {total > links.length ? <p className="cg-muted">{t('UX.MOD_SYM_MORE_LINKS', { count: total - links.length })}</p> : null}
    </section>
  );
}
