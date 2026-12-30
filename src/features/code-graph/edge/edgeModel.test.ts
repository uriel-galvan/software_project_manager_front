import { describe, expect, it } from 'vitest';
import type { EdgeDetail, EdgeSite } from '@/types/codeEdgeDetail';
import { chainLinks, highlightName, shortName, siteMatches, splitPath, tokenizeLine, totalUses, visibleUses, weakestLink } from './edgeModel';

function detail(back: EdgeDetail['back']): EdgeDetail {
  return { source: 'apis.a', target: 'apis.b', imports: 3, back } as unknown as EdgeDetail;
}

const site = {
  names: ['Log', 'run'],
  uses: [{ name: 'Log', symbol: 'f', line: 3, count: 2 }, { name: 'run', symbol: null, line: 9, count: 1 }],
} as unknown as EdgeSite;

describe('la cadena del ciclo', () => {
  it('sin camino de vuelta es solo A → B y no hay enlace débil', () => {
    const links = chainLinks(detail({ exists: false, path: [], hops: [], direct: null }));
    expect(links).toHaveLength(1);
    expect(weakestLink(links)).toBeNull();
  });

  it('con ciclo suma los saltos y el más débil es el de menos imports (el primero si empatan)', () => {
    const links = chainLinks(detail({
      exists: true, path: ['apis.b', 'apis.c', 'apis.a'], direct: null,
      hops: [{ source: 'apis.b', target: 'apis.c', imports: 2 }, { source: 'apis.c', target: 'apis.a', imports: 1 }],
    }));
    expect(links.map((link) => link.imports)).toEqual([3, 2, 1]);
    expect(weakestLink(links)).toMatchObject({ source: 'apis.c', target: 'apis.a', imports: 1 });
  });

  it('ignora los saltos con imports desconocidos', () => {
    const links = chainLinks(detail({
      exists: true, path: [], direct: null, hops: [{ source: 'apis.b', target: 'apis.a', imports: null }],
    }));
    expect(weakestLink(links)).toMatchObject({ isMain: true });
  });
});

describe('el filtro por nombre y el resaltado', () => {
  it('filtra imports y usos por el nombre elegido', () => {
    expect(siteMatches(site, null)).toBe(true);
    expect(siteMatches(site, 'Log')).toBe(true);
    expect(siteMatches(site, 'otro')).toBe(false);
    expect(visibleUses(site, 'run')).toHaveLength(1);
    expect(visibleUses(site, null)).toHaveLength(2);
  });

  it('el nombre calificado de «Qué se importa» casa con el nombre local del código', () => {
    expect(siteMatches(site, 'pkg.models.Log')).toBe(true);
    expect(siteMatches(site, 'pkg.models.otro')).toBe(false);
    expect(visibleUses(site, 'pkg.models.run')).toHaveLength(1);
  });

  it('suma los usos, parte la ruta y el nombre corto es el último tramo', () => {
    expect(totalUses([{ name: 'a', count: 8 }, { name: 'b', count: 5 }])).toBe(13);
    expect(splitPath('apis/x/y.py')).toEqual({ name: 'y.py', dir: 'apis/x/' });
    expect(splitPath('y.py')).toEqual({ name: 'y.py', dir: '' });
    expect(shortName('apis.knowledge.services')).toBe('services');
  });

  it('colorea palabras clave y nombres importados', () => {
    const tokens = tokenizeLine('from apis.x import Log, otro', new Set(['Log']));
    expect(tokens.filter((token) => token.kind === 'kw').map((token) => token.text)).toEqual(['from', 'import']);
    expect(tokens.filter((token) => token.kind === 'name').map((token) => token.text)).toEqual(['Log']);
  });

  it('resalta el nombre importado solo como palabra completa', () => {
    const parts = highlightName('return cliente.pedir(cliente2)', 'cliente');
    expect(parts.filter((part) => part.isName)).toHaveLength(1);
    expect(parts.map((part) => part.text).join('')).toBe('return cliente.pedir(cliente2)');
  });
});
