/** DUMB — pinta el árbol de `markdown.ts`. Nunca inyecta HTML: lo que traiga la nota es texto. */
import { useTranslation } from 'react-i18next';
import type { NoteLink } from '@/types/notes';
import { parseMarkdown, type Block, type Inline } from './markdown';

interface MarkdownViewProps {
  source: string;
  /** Resolución de los `[[enlaces]]`, la manda el hub junto con la nota. */
  links: readonly NoteLink[];
  /** Hash de una nota (`#/dev/notes/…`). */
  noteHref: (slug: string) => string;
  /** Si viene, un `[[enlace]]` se abre aquí mismo en vez de navegar a la pantalla de la nota. */
  onOpenNote?: (slug: string) => void;
}

export function MarkdownView({ source, links, noteHref, onOpenNote }: MarkdownViewProps): React.ReactElement {
  const { t } = useTranslation();
  const bySlug = new Map(links.map((link) => [link.target, link]));

  const renderInline = (nodes: readonly Inline[]): React.ReactNode[] =>
    nodes.map((node, index) => {
      switch (node.kind) {
        case 'text':
          return <span key={index}>{node.text}</span>;
        case 'code':
          return <code key={index} className="cp-code note-inline-code">{node.text}</code>;
        case 'strong':
          return <strong key={index}>{renderInline(node.children)}</strong>;
        case 'em':
          return <em key={index}>{renderInline(node.children)}</em>;
        case 'link':
          return <a key={index} href={node.href} target="_blank" rel="noopener noreferrer">{node.text}</a>;
        case 'ref':
          return <sup key={index} className="note-ref" aria-label={t('UX.GLOSSARY_REF_MARK', { n: node.n })}>{node.n}</sup>;
        case 'wikilink': {
          const target = bySlug.get(node.target);
          return target?.slug ? (
            <a key={index} className="note-wikilink" href={noteHref(target.slug)} title={target.title ?? undefined}
              onClick={onOpenNote ? (event) => { event.preventDefault(); onOpenNote(target.slug ?? ''); } : undefined}>
              {node.label}
            </a>
          ) : (
            <span key={index} className="note-wikilink note-wikilink--broken" title={t('NOTES.LINK_BROKEN')}>
              {node.label}
            </span>
          );
        }
      }
    });

  const renderBlock = (block: Block, index: number): React.ReactNode => {
    switch (block.kind) {
      case 'heading': {
        const Tag = `h${Math.min(block.level + 1, 6)}` as 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
        return <Tag key={index}>{renderInline(block.inline)}</Tag>;
      }
      case 'paragraph':
        return <p key={index}>{renderInline(block.inline)}</p>;
      case 'list': {
        const Tag = block.ordered ? 'ol' : 'ul';
        return (
          <Tag key={index}>
            {block.items.map((item, itemIndex) => <li key={itemIndex}>{renderInline(item)}</li>)}
          </Tag>
        );
      }
      case 'code':
        return (
          <figure key={index} className="note-code">
            {block.lang ? <figcaption className="note-muted">{block.lang}</figcaption> : null}
            <pre className="cp-code"><code>{block.text}</code></pre>
          </figure>
        );
      case 'quote':
        return <blockquote key={index}>{renderInline(block.inline)}</blockquote>;
      case 'table':
        return (
          <div key={index} className="note-table-wrap">
            <table className="note-table">
              <thead>
                <tr>{block.header.map((cell, cellIndex) => <th key={cellIndex}>{renderInline(cell)}</th>)}</tr>
              </thead>
              <tbody>
                {block.rows.map((row, rowIndex) => (
                  <tr key={rowIndex}>
                    {row.map((cell, cellIndex) => <td key={cellIndex}>{renderInline(cell)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      case 'rule':
        return <hr key={index} />;
    }
  };

  return <div className="note-body">{parseMarkdown(source).map(renderBlock)}</div>;
}
