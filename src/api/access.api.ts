/** El panel de accesos y el token personal. Una función por ruta; sin lógica de pantalla. */
import { apiGet, apiSend } from './client';
import type { HubPerson, PersonalToken, PersonUpdateInput } from '@/types/access';

export function fetchPeople(signal?: AbortSignal): Promise<HubPerson[]> {
  return apiGet<HubPerson[]>('/access/users/', undefined, signal);
}

export function updatePerson(id: number, input: PersonUpdateInput): Promise<HubPerson> {
  return apiSend<HubPerson>('PATCH', `/access/users/${id}/`, { ...input });
}

export function approvePerson(id: number): Promise<HubPerson> {
  return apiSend<HubPerson>('POST', `/access/users/${id}/approve/`);
}

export function revokePerson(id: number): Promise<HubPerson> {
  return apiSend<HubPerson>('POST', `/access/users/${id}/revoke/`);
}

export function issueMyToken(): Promise<PersonalToken> {
  return apiSend<PersonalToken>('POST', '/auth/me/token/');
}
