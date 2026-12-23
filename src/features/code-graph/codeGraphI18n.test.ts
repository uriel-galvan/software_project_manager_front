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

const esKeys = flatten((es as { CODEGRAPH: Tree }).CODEGRAPH).sort();
const enKeys = flatten((en as { CODEGRAPH: Tree }).CODEGRAPH).sort();

/** Toda clave `'CODEGRAPH.X'` escrita en la pantalla, en un `t()` o en una lista que luego pasa por `t()`. */
function usedKeys(): string[] {
  const keys = new Set<string>();
  for (const file of readdirSync(__dirname).filter((name) => /\.tsx?$/.test(name) && !name.endsWith('.test.ts'))) {
    const source = readFileSync(join(__dirname, file), 'utf8');
    for (const match of source.matchAll(/['`]CODEGRAPH\.([A-Z_.]+)['`]/g)) keys.add(match[1] ?? '');
  }
  return [...keys].sort();
}

/** Una clave con `count` vale si existen sus formas plurales `_one` y `_other`. */
function exists(keys: readonly string[], key: string): boolean {
  return keys.includes(key) || (keys.includes(`${key}_one`) && keys.includes(`${key}_other`));
}

describe('textos de las dependencias de código', () => {
  it('español e inglés tienen exactamente las mismas claves', () => {
    expect(enKeys).toEqual(esKeys);
  });

  it('cada clave que usa la pantalla existe en los dos idiomas', () => {
    const used = usedKeys();
    expect(used.length).toBeGreaterThan(30);
    expect(used.filter((key) => !exists(esKeys, key))).toEqual([]);
    expect(used.filter((key) => !exists(enKeys, key))).toEqual([]);
  });
});
