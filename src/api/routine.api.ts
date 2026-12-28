/** Rutina nocturna de un servicio: si la comprobación de código y la de contratos se hicieron cada día. */
import { apiGet } from './client';
import type { ServiceRoutine } from '@/types/contract';

export function fetchServiceRoutine(slug: string, signal?: AbortSignal): Promise<ServiceRoutine> {
  return apiGet<ServiceRoutine>(`/services/${encodeURIComponent(slug)}/routine/`, {}, signal);
}
