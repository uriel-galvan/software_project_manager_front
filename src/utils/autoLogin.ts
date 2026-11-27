/** Memoria del login automático en `sessionStorage` (por pestaña). Si está bloqueado, se sigue sin ella. */

const ATTEMPT_KEY = 'hub.autoLoginAt';
const SUPPRESSED_KEY = 'hub.autoLoginOff';

function safe<T>(action: () => T, fallback: T): T {
  try {
    return action();
  } catch {
    return fallback;
  }
}

/** Marca de tiempo (ms) del último intento automático, o null. */
export function lastAttemptAt(): number | null {
  const raw = safe(() => window.sessionStorage.getItem(ATTEMPT_KEY), null);
  const value = raw ? Number(raw) : NaN;
  return Number.isFinite(value) ? value : null;
}

export function markAttempt(now: number): void {
  safe(() => window.sessionStorage.setItem(ATTEMPT_KEY, String(now)), undefined);
}

export function clearAttempt(): void {
  safe(() => window.sessionStorage.removeItem(ATTEMPT_KEY), undefined);
}

/** Tras cerrar sesión a propósito no se vuelve a entrar solo: GitHub aprobaría al instante. */
export function isSuppressed(): boolean {
  return safe(() => window.sessionStorage.getItem(SUPPRESSED_KEY) === '1', false);
}

export function suppress(): void {
  safe(() => window.sessionStorage.setItem(SUPPRESSED_KEY, '1'), undefined);
}

/** Entrar a mano (botón) reactiva el login automático. */
export function unsuppress(): void {
  safe(() => window.sessionStorage.removeItem(SUPPRESSED_KEY), undefined);
}
