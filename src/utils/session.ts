/** Lógica pura del inicio de sesión: sin React ni `window`, se prueba con `check:docs`. */

/** Errores con los que el hub devuelve al front tras un login fallido (`?login_error=`). */
export const LOGIN_ERRORS = ['not_configured', 'invalid_state', 'denied', 'keycloak', 'no_email'] as const;
export type LoginError = (typeof LOGIN_ERRORS)[number];

/** Tras un intento, no se reintenta solo durante este tiempo: evita un bucle de redirecciones. */
export const AUTO_LOGIN_COOLDOWN_MS = 2 * 60 * 1000;

/** El error de login que trae la URL (`?login_error=keycloak`), o null si no hay o es desconocido. */
export function loginErrorOf(search: string): LoginError | null {
  const value = new URLSearchParams(search).get('login_error');
  return LOGIN_ERRORS.find((known) => known === value) ?? null;
}

export interface AutoLoginInput {
  /** `GET /auth/me/` ya respondió. */
  isKnown: boolean;
  /** El hub dice que hay una sesión vigente (cookie sin vencer y persona conocida). */
  isAuthenticated: boolean;
  /** La persona cerró sesión a propósito en esta pestaña. */
  isSuppressed: boolean;
  /** `location.search` actual: si trae un error de login, no se insiste. */
  search: string;
  /** Marca de tiempo (ms) del último intento automático, o null si nunca. */
  lastAttemptAt: number | null;
  now: number;
}

/**
 * ¿Hay que mandar a la persona a Keycloak sin que pulse nada?
 * Solo si el hub ya respondió que NO hay sesión, el último login no falló y no se acaba de intentar.
 * Con sesión vigente no se hace nada: no se repite la autenticación.
 */
export function shouldAutoLogin(input: AutoLoginInput): boolean {
  if (!input.isKnown || input.isAuthenticated || input.isSuppressed) return false;
  if (loginErrorOf(input.search) !== null) return false;
  if (input.lastAttemptAt !== null && input.now - input.lastAttemptAt < AUTO_LOGIN_COOLDOWN_MS) {
    return false;
  }
  return true;
}
