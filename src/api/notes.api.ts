/** Lectura de las notas de la base de conocimiento. Sin lógica de pantalla. */
import { apiGet, apiSend } from './client';
import type {
  GlossarySearchPayload,
  NoteAction,
  NoteDetail,
  NoteFilters,
  NoteListPayload,
  NoteStatusChangeResult,
  NoteVersionDiff,
  NoteVersionList,
} from '@/types/notes';

export function fetchNotes(filters: NoteFilters = {}, signal?: AbortSignal): Promise<NoteListPayload> {
  return apiGet<NoteListPayload>(
    '/notes/',
    {
      service: filters.service, include_obsolete: filters.includeObsolete,
      type: filters.type, q: filters.query, summary: filters.withSummary,
    },
    signal,
  );
}

/** Busca un término del glosario: primero por texto y después por significado. */
export function searchGlossary(query: string, service: string, signal?: AbortSignal): Promise<GlossarySearchPayload> {
  return apiGet<GlossarySearchPayload>('/glossary/search/', { q: query, service: service || undefined }, signal);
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
  version: number | null = null,
): Promise<NoteStatusChangeResult> {
  return apiSend<NoteStatusChangeResult>('POST', '/doc-status/state/', {
    service,
    note,
    action,
    reason,
    replaced_by: replacedBy,
    version,
  });
}

function versionsPath(slug: string): string {
  return `/notes/${slug.split('/').map(encodeURIComponent).join('/')}/versions/`;
}

/** Las versiones del texto de una nota (fase G), de la más nueva a la más vieja. */
export function fetchNoteVersions(slug: string, signal?: AbortSignal): Promise<NoteVersionList> {
  return apiGet<NoteVersionList>(versionsPath(slug), {}, signal);
}

/** Qué líneas cambiaron entre dos versiones; sin `to`, contra la de hoy. */
export function fetchNoteVersionDiff(
  slug: string,
  from: number,
  to: number | null,
  signal?: AbortSignal,
): Promise<NoteVersionDiff> {
  return apiGet<NoteVersionDiff>(
    versionsPath(slug),
    { from_version: String(from), to_version: to === null ? undefined : String(to) },
    signal,
  );
}
