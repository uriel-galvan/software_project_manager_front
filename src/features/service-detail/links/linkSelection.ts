/** Qué se tocó en el diagrama de dependencias: un servicio que lo usa, uno que usa, o el servicio central. */
export type LinkSelection =
  | { kind: 'in'; slug: string }
  | { kind: 'out'; slug: string }
  | { kind: 'center' };

/** Valor de `?link=` en la URL: `in:billing`, `out:crm` o `center`. */
export function selectionToParam(selection: LinkSelection | null): string | undefined {
  if (!selection) return undefined;
  return selection.kind === 'center' ? 'center' : `${selection.kind}:${selection.slug}`;
}

export function selectionFromParam(value: string | null): LinkSelection | null {
  if (!value) return null;
  if (value === 'center') return { kind: 'center' };
  const [kind, ...rest] = value.split(':');
  const slug = rest.join(':');
  if ((kind === 'in' || kind === 'out') && slug) return { kind, slug };
  return null;
}

/** Los filtros de `/graph/links/` que pide cada selección; el central pide los dos sentidos. */
export function selectionFilters(
  selection: LinkSelection,
  slug: string,
): { titleKey: string; /* vacío: el título lo pone el panel */ source?: string; target?: string }[] {
  if (selection.kind === 'in') return [{ titleKey: '', source: selection.slug, target: slug }];
  if (selection.kind === 'out') return [{ titleKey: '', source: slug, target: selection.slug }];
  return [{ titleKey: 'UX.LINK_CENTER_IN', target: slug }, { titleKey: 'UX.LINK_CENTER_OUT', source: slug }];
}
