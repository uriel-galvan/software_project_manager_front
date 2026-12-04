/** Hallazgos de documentación. Una función por ruta; sin lógica de pantalla. */
import { apiGet, apiSend } from './client';
import type { Finding, FindingStatus, FindingsPage, FindingsQuery } from '@/types/findings';

export function fetchFindings(query: FindingsQuery, signal?: AbortSignal): Promise<FindingsPage> {
  return apiGet<FindingsPage>('/findings/', { ...query }, signal);
}

export function updateFindingStatus(id: number, status: FindingStatus): Promise<Finding> {
  return apiSend<Finding>('PATCH', `/findings/${id}/`, { status });
}
