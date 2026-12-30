import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { FLOW_ROLES } from '@/types/codeFlow';
import en from '@/i18n/locales/ux.en.json';
import es from '@/i18n/locales/ux.es.json';

const esKeys = Object.keys(es).sort();
const enKeys = Object.keys(en).sort();

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sources(path);
    return /\.tsx?$/.test(name) && !name.endsWith('.test.ts') ? [path] : [];
  });
}

/** Toda clave `UX.EXPLORER_*`, `UX.EDGE_*` o `UX.MOD_*` o `UX.FLOW_*` escrita en el Explorador. */
function usedKeys(): string[] {
  const keys = new Set<string>();
  for (const file of sources(__dirname)) {
    for (const match of readFileSync(file, 'utf8').matchAll(/['`]UX\.((?:EXPLORER|EDGE|MOD|FLOW)_[A-Z_]+)['`]/g)) keys.add(match[1] ?? '');
  }
  return [...keys].sort();
}

/** Una clave con `count` vale si existen sus formas plurales `_one` y `_other`. */
function exists(keys: readonly string[], key: string): boolean {
  return keys.includes(key) || (keys.includes(`${key}_one`) && keys.includes(`${key}_other`));
}

describe('textos del Explorador de código', () => {
  it('español e inglés tienen las mismas claves', () => {
    expect(enKeys).toEqual(esKeys);
  });

  it('cada clave que usa el Explorador existe en los dos idiomas', () => {
    const used = usedKeys();
    expect(used.length).toBeGreaterThan(40);
    expect(used.filter((key) => !exists(esKeys, key))).toEqual([]);
    expect(used.filter((key) => !exists(enKeys, key))).toEqual([]);
  });

  it('las claves que se arman en código existen para cada valor posible', () => {
    const dynamic = [
      ...['class', 'function', 'method'].flatMap((kind) => [`MOD_KIND_${kind}`, `MOD_KIND_ONE_${kind}`]),
      ...['SYMBOLS', 'DEPS', 'FILES', 'NOTE'].map((tab) => `MOD_TAB_${tab}`),
      ...['MAP', 'MODULES', 'FLOWS'].map((screen) => `EXPLORER_SCREEN_${screen}`),
      ...FLOW_ROLES.map((role) => `FLOW_ROLE_${role}`),
    ];
    expect(dynamic.filter((key) => !exists(esKeys, key) || !exists(enKeys, key))).toEqual([]);
  });

  it('una clave con formas plurales recibe `count` como número (con un texto da la clave pelada)', () => {
    const wrong: string[] = [];
    for (const file of sources(__dirname)) {
      for (const match of readFileSync(file, 'utf8').matchAll(/t\('UX\.([A-Z_]+)',\s*\{[^}]*count:\s*exactNumber/g)) {
        if (esKeys.includes(`${match[1]}_one`)) wrong.push(`${file}: ${match[1]}`);
      }
    }
    expect(wrong).toEqual([]);
  });

  it('ningún texto del Explorador quedó vacío', () => {
    for (const [key, value] of Object.entries(es)) if (/^(EXPLORER|EDGE|MOD|FLOW)_/.test(key)) expect(value, key).not.toBe('');
  });
});
