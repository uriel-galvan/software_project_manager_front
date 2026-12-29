/** Lectura de las notas de la base de conocimiento. Sin lógica de pantalla. */
import { apiGet, apiSend } from './client';
import type {
  NoteAction,
  NoteDetail,
  NoteFilters,
  NoteListPayload,
  NoteStatusChangeResult,
} from '@/types/notes';

export function fetchNotes(filters: NoteFilters = {}, signal?: AbortSignal): Promise<NoteListPayload> {
  return apiGet<NoteListPayload>(
    '/notes/',
    { service: filters.service, include_obsolete: filters.includeObsolete },
    signal,
  );
}

/** El slug trae `/` (`servicio/archivo`): se codifica por tramos, no entero. */
export function fetchNote(slug: string, signal?: AbortSignal): Promise<NoteDetail> {
  const path = slug.split('/').map(encodeURIComponent).join('/');
  return apiGet<NoteDetail>(`/notes/${path}/`, {}, signal);
}

/** Cambia el estado de una nota con motivo (lo mismo que `cambiar_estado` del MCP). El hub exige escritura. */
export function changeNoteStatus(
  service: string,
  note: string,
  action: NoteAction,
  reason: string,
  replacedBy = '',
): Promise<NoteStatusChangeResult> {
  return apiSend<NoteStatusChangeResult>('POST', '/doc-status/state/', {
    service,
    note,
    action,
    reason,
    replaced_by: replacedBy,
  });
}
