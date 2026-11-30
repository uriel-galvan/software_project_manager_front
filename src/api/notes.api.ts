/** Lectura de las notas de la base de conocimiento. Sin lógica de pantalla. */
import { apiGet } from './client';
import type { NoteDetail, NoteFilters, NoteListPayload } from '@/types/notes';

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
