/**
 * La sesión del hub (`GET /auth/me/`). Leerla también deja la cookie CSRF que las
 * escrituras necesitan, así que toda pantalla que escribe la pide primero.
 */
import { fetchMe } from '@/api/docs.api';
import { useAsync, type AsyncState } from '@/hooks/useAsync';
import type { Me } from '@/types/api';

export function useMe(): AsyncState<Me> {
  return useAsync<Me>((signal) => fetchMe(signal), []);
}
