/**
 * Puente entre un dato y el token CSS que lo pinta. Ningún componente
 * decide un color por su cuenta, y aquí no hay hex: solo nombres de token.
 */
import type { HttpMethod } from '@/types/api';
import type { HealthStatus } from '@/types/ui';
export interface TokenPair {
    fg: string;
    bg: string;
}
export declare function methodTokens(method: HttpMethod | 'TASK' | string): TokenPair;
export declare function healthTokens(status: HealthStatus): TokenPair;
/**
 * Tinte estable por slug. Es reparto, no semántica: el mismo servicio
 * conserva su cuadro entre pantallas y recargas.
 */
export declare function serviceTint(slug: string): TokenPair;
