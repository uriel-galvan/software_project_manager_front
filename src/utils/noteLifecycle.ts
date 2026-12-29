/** Qué cambios de estado ofrece el detalle de una nota (fase F). El hub vuelve a validar cada uno. */
import type { NoteAction, NoteLifecycle } from '@/types/notes';

/** El `status` que el hub usa para una interpretación verificada (`note_status.STATUS_OF`). */
const CONFIRMED_STATUS = 'confirmada';

/**
 * Las acciones que tienen sentido para la nota tal como está: una vigente se retira, cambia su `status`
 * o resuelve la propuesta del pipeline; una retirada u obsoleta solo se restaura (el hub explica si no puede).
 */
export function availableActions(lifecycle: NoteLifecycle | undefined, status: string, type = ''): NoteAction[] {
  if (!lifecycle) return [];
  if (lifecycle.state !== 'vigente') return ['restaurar'];
  const actions: NoteAction[] = [status === CONFIRMED_STATUS ? 'por-confirmar' : 'confirmar'];
  if (lifecycle.has_proposal) actions.push('aceptar-propuesta', 'rechazar-propuesta');
  // Solo las notas de endpoint y de módulo se juzgan contra el código (fase H).
  if (INVALIDABLE_TYPES.includes(type)) actions.push('invalidar');
  actions.push('retirar');
  return actions;
}

const INVALIDABLE_TYPES: readonly string[] = ['endpoint', 'modulo'];

/** `retirar` es la única que pide (opcional) la nota que la reemplaza. */
export function asksForReplacement(action: NoteAction): boolean {
  return action === 'retirar';
}

/** Las acciones que sacan la nota de la búsqueda y del avance van en rojo. */
export function isDestructive(action: NoteAction): boolean {
  return action === 'retirar' || action === 'rechazar-propuesta' || action === 'restaurar-version' || action === 'invalidar';
}

export type DiffLineKind = 'file' | 'hunk' | 'add' | 'remove' | 'context';

/** Cómo pintar una línea del diff unificado que devuelve el hub (`difflib.unified_diff`). */
export function diffLineKind(line: string): DiffLineKind {
  if (line.startsWith('+++') || line.startsWith('---')) return 'file';
  if (line.startsWith('@@')) return 'hunk';
  if (line.startsWith('+')) return 'add';
  if (line.startsWith('-')) return 'remove';
  return 'context';
}

/** La versión con la que se compara por omisión: la anterior a la de hoy (o ninguna si solo hay una). */
export function defaultCompareVersion(current: number | null): number | null {
  return current !== null && current > 1 ? current - 1 : null;
}
