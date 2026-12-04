/** Sistemas: una función por ruta del hub, sin lógica de pantalla. */
import { apiGet, apiSend } from './client';
import type { SystemCreateInput, SystemInput, SystemSummary } from '@/types/systems';

export async function fetchSystems(signal?: AbortSignal): Promise<SystemSummary[]> {
  const payload = await apiGet<{ systems: SystemSummary[] }>('/systems/', undefined, signal);
  return payload.systems;
}

export function fetchSystem(slug: string, signal?: AbortSignal): Promise<SystemSummary> {
  return apiGet<SystemSummary>(`/systems/${encodeURIComponent(slug)}/`, undefined, signal);
}

export function createSystem(input: SystemCreateInput): Promise<SystemSummary> {
  return apiSend<SystemSummary>('POST', '/systems/', { ...input });
}

/** `members` reemplaza la membresía que la persona ve; los miembros que no ve se conservan. */
export function updateSystem(slug: string, input: Partial<SystemInput>): Promise<SystemSummary> {
  return apiSend<SystemSummary>('PATCH', `/systems/${encodeURIComponent(slug)}/`, { ...input });
}

export function deleteSystem(slug: string): Promise<void> {
  return apiSend<void>('DELETE', `/systems/${encodeURIComponent(slug)}/`);
}
