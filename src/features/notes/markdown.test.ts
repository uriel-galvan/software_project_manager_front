import { describe, expect, it } from 'vitest';
import { parseInline, parseMarkdown, safeHref } from './markdown';

describe('parseInline', () => {
  it('reconoce wikilinks, con alias y con ancla', () => {
    expect(parseInline('ver [[crear-ticket]] y [[a/b#sec|el cobro]]')).toEqual([
      { kind: 'text', text: 'ver ' },
      { kind: 'wikilink', target: 'crear-ticket', label: 'crear-ticket' },
      { kind: 'text', text: ' y ' },
      { kind: 'wikilink', target: 'a/b', label: 'el cobro' },
    ]);
  });

  it('separa código, negrita y cursiva', () => {
    expect(parseInline('`x` **y** *z*')).toEqual([
      { kind: 'code', text: 'x' },
      { kind: 'text', text: ' ' },
      { kind: 'strong', children: [{ kind: 'text', text: 'y' }] },
      { kind: 'text', text: ' ' },
      { kind: 'em', children: [{ kind: 'text', text: 'z' }] },
    ]);
  });

  it('un enlace que no es http(s) queda como texto plano', () => {
    const nodes = parseInline('[clic](javascript:alert(1))');
    expect(nodes.some((node) => node.kind === 'link')).toBe(false);
    expect(nodes[0]).toEqual({ kind: 'text', text: 'clic' });
    expect(safeHref('https://x.test/a')).toBe('https://x.test/a');
    expect(safeHref('javascript:alert(1)')).toBeNull();
  });
});

describe('parseMarkdown', () => {
  it('lee encabezados, listas y párrafos que continúan en varias líneas', () => {
    const blocks = parseMarkdown('# Título\n\nprimera\nsegunda\n\n- uno\n- dos\n  sigue\n\n1. a\n2. b');
    expect(blocks.map((b) => b.kind)).toEqual(['heading', 'paragraph', 'list', 'list']);
    expect(blocks[1]).toEqual({ kind: 'paragraph', inline: [{ kind: 'text', text: 'primera segunda' }] });
    expect(blocks[2]).toMatchObject({ ordered: false });
    expect((blocks[2] as { items: unknown[] }).items).toHaveLength(2);
    expect(blocks[3]).toMatchObject({ ordered: true });
  });

  it('un bloque de código conserva su contenido tal cual, aunque parezca markdown', () => {
    const [block] = parseMarkdown('```mermaid\ngraph TD\n# no es titulo\n```');
    expect(block).toEqual({ kind: 'code', lang: 'mermaid', text: 'graph TD\n# no es titulo' });
  });

  it('un bloque de código sin cierre llega hasta el final', () => {
    expect(parseMarkdown('```\nabc')).toEqual([{ kind: 'code', lang: '', text: 'abc' }]);
  });

  it('lee tablas', () => {
    const [table] = parseMarkdown('| a | b |\n|---|---|\n| 1 | `2` |');
    expect(table.kind).toBe('table');
    const { header, rows } = table as { header: unknown[]; rows: unknown[][] };
    expect(header).toHaveLength(2);
    expect(rows).toHaveLength(1);
    expect(rows[0][1]).toEqual([{ kind: 'code', text: '2' }]);
  });

  it('lee citas y reglas', () => {
    expect(parseMarkdown('> nota\n\n---').map((b) => b.kind)).toEqual(['quote', 'rule']);
  });

  it('un texto vacío no produce bloques', () => {
    expect(parseMarkdown('')).toEqual([]);
  });
});

describe('resumen de endpoint con markdown', () => {
  it('el texto de /auth/config/ ya no deja asteriscos ni backticks visibles', () => {
    const [block] = parseMarkdown('**Uso.** Informa el modo (`production`, `keycloak`). **Técnico.** GET /api/auth/config/.');
    expect(block?.kind).toBe('paragraph');
    const inline = (block as { inline: { kind: string }[] }).inline;
    expect(inline.filter((node) => node.kind === 'strong')).toHaveLength(2);
    expect(inline.filter((node) => node.kind === 'code')).toHaveLength(2);
    expect(JSON.stringify(inline)).not.toContain('**');
    expect(JSON.stringify(inline)).not.toContain('`');
  });
});
