import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import en from '@/i18n/locales/en.json';
import es from '@/i18n/locales/es.json';

type Tree = { [key: string]: string | Tree };

function flatten(tree: Tree, prefix = ''): string[] {
  return Object.entries(tree).flatMap(([key, value]) =>
    typeof value === 'string' ? [`${prefix}${key}`] : flatten(value, `${prefix}${key}.`),
  );
}

const esKeys = flatten((es as { DATAMODEL: Tree }).DATAMODEL).sort();
const enKeys = flatten((en as { DATAMODEL: Tree }).DATAMODEL).sort();

/** Claves que se arman con una variable (`t(\`DATAMODEL.FLAG.${flag}\`)`) y valores que pueden tomar. */
const DYNAMIC: Record<string, readonly string[]> = {
  'SIGNAL.{signal}.TITLE': ['SIGNAL.datos.TITLE', 'SIGNAL.uso.TITLE', 'SIGNAL.servicios.TITLE'],
  'SIGNAL.{signal}.HELP': ['SIGNAL.datos.HELP', 'SIGNAL.uso.HELP', 'SIGNAL.servicios.HELP'],
  'SIGNAL.{signal}.COUNT': ['SIGNAL.datos.COUNT', 'SIGNAL.uso.COUNT', 'SIGNAL.servicios.COUNT'],
  'FLAG.{flag}': ['FLAG.PK', 'FLAG.FK', 'FLAG.UK', 'FLAG.INDEX'],
  'CONSTRAINT.{kind}': ['CONSTRAINT.unique', 'CONSTRAINT.check', 'CONSTRAINT.index'],
  'REL_KIND.{kind}': ['REL_KIND.fk', 'REL_KIND.o2o', 'REL_KIND.m2m', 'REL_KIND.generic'],
  'SCOPE.{bucket}': ['SCOPE.local', 'SCOPE.external', 'SCOPE.unresolved'],
  'ACCESS.{access}': ['ACCESS.read', 'ACCESS.write', 'ACCESS.unknown'],
  'KIND.{kind}': ['KIND.concrete', 'KIND.abstract', 'KIND.proxy', 'KIND.unmanaged'],
  'LINK.{kind}': ['LINK.usa', 'LINK.lee_datos', 'LINK.publica'],
};

function usedKeys(): string[] {
  const dir = __dirname;
  const keys = new Set<string>();
  for (const file of readdirSync(dir).filter((name) => /\.(tsx|ts)$/.test(name) && !name.endsWith('.test.ts'))) {
    const source = readFileSync(join(dir, file), 'utf8');
    for (const match of source.matchAll(/t\(\s*[`']DATAMODEL\.([^`']+)[`']/g)) {
      const raw = (match[1] ?? '').replace(/\$\{[^}]*\}/g, (token) => `{${token.slice(2, -1).split('.').pop() ?? ''}}`);
      const expanded = DYNAMIC[raw];
      if (expanded) expanded.forEach((key) => keys.add(key));
      else keys.add(raw);
    }
  }
  return [...keys].sort();
}

describe('textos del modelo de datos', () => {
  it('español e inglés tienen exactamente las mismas claves', () => {
    expect(enKeys).toEqual(esKeys);
  });

  it('cada clave que usa la pantalla existe en los dos idiomas', () => {
    const used = usedKeys();
    expect(used.length).toBeGreaterThan(40);
    expect(used.filter((key) => !esKeys.includes(key))).toEqual([]);
    expect(used.filter((key) => !enKeys.includes(key))).toEqual([]);
  });

  it('ningún texto del hub se queda sin clave: no quedan variables sin expandir', () => {
    expect(usedKeys().filter((key) => key.includes('{'))).toEqual([]);
  });
});
