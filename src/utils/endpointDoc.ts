/** Lectura de lo que el manifest declara de un endpoint (`x-registry.requiere`), sin inventar nada. */

export type RequirementKind = 'auth' | 'preconditions' | 'idempotent' | 'effects' | 'other';

export interface RequirementRow {
  kind: RequirementKind;
  /** Clave original del manifest; solo se muestra en las filas `other`. */
  key: string;
  /** Una línea por elemento (listas) o un único texto. */
  values: string[];
  /** Solo `idempotent`: el booleano declarado. */
  flag?: boolean;
}

const KNOWN: Record<string, RequirementKind> = {
  auth: 'auth',
  precondiciones: 'preconditions',
  idempotente: 'idempotent',
  efectos: 'effects',
};
const ORDER: readonly RequirementKind[] = ['auth', 'preconditions', 'effects', 'idempotent', 'other'];

function toLines(value: unknown): string[] {
  if (value === null || value === undefined || value === '') return [];
  if (Array.isArray(value)) return value.flatMap(toLines);
  if (typeof value === 'object') return [JSON.stringify(value)];
  return [String(value)];
}

/** Las filas de «Requisitos y efectos»: lo conocido primero y en orden fijo, lo demás al final. */
export function requirementRows(requires: Record<string, unknown> | null | undefined): RequirementRow[] {
  const rows: RequirementRow[] = [];
  for (const [key, value] of Object.entries(requires ?? {})) {
    const kind = KNOWN[key] ?? 'other';
    if (kind === 'idempotent' && typeof value === 'boolean') {
      rows.push({ kind, key, values: [], flag: value });
      continue;
    }
    const values = toLines(value);
    if (values.length > 0) rows.push({ kind, key, values });
  }
  return rows.sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind));
}

/** Quita el formato markdown de una línea (negritas, código, enlaces, encabezados) para usarla como título. */
export function plainText(markdown: string): string {
  return markdown
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/(\*|_)(.*?)\1/g, '$2')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}
