/**
 * Lógica pura de la pantalla del modelo de datos: rutas, agrupar y filtrar modelos y nombres de archivo.
 * Sin React ni red: se prueba en `datamodel.test.ts`.
 */
import type { Environment } from '@/types/api';
import type {
  DataView,
  ModelField,
  ModelFilters,
  ModelRelation,
  ModelSummary,
  ModuleRef,
  ModuleRow,
} from '@/types/datamodel';
import type { Route } from '@/types/ui';

/** Valor del filtro de módulo que deja solo los modelos pendientes de asignar. */
export const UNASSIGNED_FILTER = '__sin_modulo__';

export const EMPTY_MODEL_FILTERS: ModelFilters = { query: '', module: '', inCode: null };

/** Ruta del documento global (`vista` servicio o mapa) o, con `moduleKey`, el de un módulo. */
export function dataRoute(env: Environment, slug: string, moduleKey?: string, view?: DataView): Route {
  if (moduleKey) return { screen: 'dataModule', env, slug, moduleKey };
  return view === 'mapa' ? { screen: 'data', env, slug, search: 'vista=mapa' } : { screen: 'data', env, slug };
}

/** La vista pedida en `?vista=`; cualquier otro valor cae en el diagrama del servicio. */
export function viewOf(search: string | null | undefined): DataView {
  return new URLSearchParams(search ?? '').get('vista') === 'mapa' ? 'mapa' : 'servicio';
}

/** Nombre del archivo que descarga el botón «.md»: el mismo que pone el hub en `Content-Disposition`. */
export function markdownFileName(slug: string, view: DataView, moduleKey?: string): string {
  if (moduleKey) return `datos-${slug}-${moduleKey}.md`;
  return view === 'mapa' ? `datos-${slug}-mapa.md` : `datos-${slug}.md`;
}

export interface ModelGroup {
  /** `null` es el grupo «sin módulo». */
  module: ModuleRef | null;
  models: ModelSummary[];
}

function byLabel(a: ModelSummary, b: ModelSummary): number {
  return a.label.localeCompare(b.label);
}

/**
 * Agrupa los modelos por módulo: los módulos por nombre y, al final, el grupo «sin módulo»
 * (que se muestra, no se descarta). Un módulo sin modelos no aparece.
 */
export function groupModelsByModule(models: readonly ModelSummary[]): ModelGroup[] {
  const named = new Map<string, ModelGroup>();
  const unassigned: ModelSummary[] = [];
  for (const model of models) {
    if (model.module === null) {
      unassigned.push(model);
      continue;
    }
    const group = named.get(model.module.key) ?? { module: model.module, models: [] };
    group.models.push(model);
    named.set(model.module.key, group);
  }
  const groups = [...named.values()]
    .map((group) => ({ ...group, models: [...group.models].sort(byLabel) }))
    .sort((a, b) => (a.module?.name ?? '').localeCompare(b.module?.name ?? ''));
  return unassigned.length > 0 ? [...groups, { module: null, models: unassigned.sort(byLabel) }] : groups;
}

/** Filtra por texto (en `label` o tabla), módulo y vigencia. El texto no distingue mayúsculas. */
export function filterModels(models: readonly ModelSummary[], filters: ModelFilters): ModelSummary[] {
  const query = filters.query.trim().toLowerCase();
  return models.filter((model) => {
    if (filters.inCode !== null && model.in_code !== filters.inCode) return false;
    if (filters.module === UNASSIGNED_FILTER) {
      if (model.module !== null) return false;
    } else if (filters.module && model.module?.key !== filters.module) {
      return false;
    }
    if (!query) return true;
    return model.label.toLowerCase().includes(query) || (model.table ?? '').toLowerCase().includes(query);
  });
}

export function hasActiveFilters(filters: ModelFilters): boolean {
  return filters.query.trim() !== '' || filters.module !== '' || filters.inCode !== null;
}

/** Los módulos curados que se pueden asignar a un modelo, por nombre. El grupo «sin módulo» no es opción. */
export function moduleOptions(rows: readonly ModuleRow[]): ModuleRef[] {
  const seen = new Map<string, ModuleRef>();
  for (const row of rows) if (row.module) seen.set(row.module.key, row.module);
  return [...seen.values()].sort((a, b) => a.name.localeCompare(b.name));
}

/** Nombres de campo que son clave foránea (`fk` u `o2o`) según las relaciones del modelo. */
export function foreignKeyFields(relations: readonly Pick<ModelRelation, 'field' | 'kind'>[]): ReadonlySet<string> {
  return new Set(relations.filter((rel) => rel.kind === 'fk' || rel.kind === 'o2o').map((rel) => rel.field));
}

export type FieldFlag = 'PK' | 'FK' | 'UK' | 'INDEX';

/** Las marcas de un campo, en el mismo orden que las tablas del hub: PK, FK, UK (no PK) e índice. */
export function fieldFlags(field: ModelField, foreignKeys: ReadonlySet<string>): FieldFlag[] {
  const flags: FieldFlag[] = [];
  if (field.pk) flags.push('PK');
  if (foreignKeys.has(field.name)) flags.push('FK');
  if (field.unique && !field.pk) flags.push('UK');
  if (field.index) flags.push('INDEX');
  return flags;
}
