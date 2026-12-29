/** Qué cambios de estado ofrece el detalle de una nota (fase F). El hub vuelve a validar cada uno. */
import type { NoteAction, NoteLifecycle } from '@/types/notes';

/** El `status` que el hub usa para una interpretación verificada (`note_status.STATUS_OF`). */
const CONFIRMED_STATUS = 'confirmada';

/**
 * Las acciones que tienen sentido para la nota tal como está: una vigente se retira, cambia su `status`
 * o resuelve la propuesta del pipeline; una retirada u obsoleta solo se restaura (el hub explica si no puede).
 */
export function availableActions(lifecycle: NoteLifecycle | undefined, status: string): NoteAction[] {
  if (!lifecycle) return [];
  if (lifecycle.state !== 'vigente') return ['restaurar'];
  const actions: NoteAction[] = [status === CONFIRMED_STATUS ? 'por-confirmar' : 'confirmar'];
  if (lifecycle.has_proposal) actions.push('aceptar-propuesta', 'rechazar-propuesta');
  actions.push('retirar');
  return actions;
}

/** `retirar` es la única que pide (opcional) la nota que la reemplaza. */
export function asksForReplacement(action: NoteAction): boolean {
  return action === 'retirar';
}

/** Las acciones que sacan la nota de la búsqueda y del avance van en rojo. */
export function isDestructive(action: NoteAction): boolean {
  return action === 'retirar' || action === 'rechazar-propuesta';
}
