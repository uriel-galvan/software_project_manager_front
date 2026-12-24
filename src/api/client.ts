/**
 * Cliente HTTP del hub. Desenvuelve la envoltura ASCEND
 * (`{status, data}`) y normaliza el error a una sola excepción.
 */
import type { AscendEnvelope, Paginated } from '@/types/api';

/**
 * Vacío = mismo origen, que es el modo normal: en desarrollo el proxy de Vite
 * reenvía `/services/apis` al hub y en producción front y backend comparten
 * reverse proxy. Solo se pone URL absoluta para apuntar a otro despliegue, y
 * entonces el hub tiene que emitir cabeceras CORS.
 */
const BASE_URL: string = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '');

function origin(): string {
  return BASE_URL || window.location.origin;
}

/** Prefijo de lectura del ecosistema (backend-standards §26). */
const API_PREFIX = '/services/apis';

/**
 * Un motivo concreto de un 400/409. El hub manda `errors` como lista de textos
 * («falta marcar …») o de `{ruta, mensaje}` (validación de plantillas y de
 * revisiones); aquí ambas formas quedan en una sola.
 */
export interface ApiErrorDetail {
  /** Ruta dentro del documento que falló; vacía si el hub no la dio. */
  path: string;
  message: string;
}

export class ApiError extends Error {
  readonly status: number;
  /** Clave i18n con la que la UI traduce el fallo. */
  readonly i18nKey: string;
  /** Los motivos puntuales del rechazo (`errors` del cuerpo); vacío si no hubo. */
  readonly details: readonly ApiErrorDetail[];
  /** `code` del hub (`ValidationError`, `Conflict`, `muy_grande`…), si lo trajo. */
  readonly code: string;

  constructor(
    message: string,
    status: number,
    i18nKey: string,
    details: readonly ApiErrorDetail[] = [],
    code = '',
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.i18nKey = i18nKey;
    this.details = details;
    this.code = code;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** `errors` del cuerpo de un error, normalizado. Lo que no se reconoce se descarta. */
export function errorDetailsOf(payload: AscendEnvelope<unknown> | null): ApiErrorDetail[] {
  if (!payload || payload.status !== 'error' || !Array.isArray(payload.errors)) return [];
  const details: ApiErrorDetail[] = [];
  for (const item of payload.errors as unknown[]) {
    if (typeof item === 'string') {
      details.push({ path: '', message: item });
    } else if (isRecord(item) && typeof item.mensaje === 'string') {
      details.push({
        path: typeof item.ruta === 'string' ? item.ruta : '',
        message: item.mensaje,
      });
    }
  }
  return details;
}

export type QueryParams = Record<string, string | number | boolean | undefined | null>;

/** URL absoluta de una ruta del hub, para lo que no es JSON (el PDF de una guía, una captura). */
export function apiUrl(path: string, params?: QueryParams): string {
  return buildUrl(path, params);
}

function buildUrl(path: string, params?: QueryParams): string {
  const url = new URL(`${origin()}${API_PREFIX}${path}`);
  for (const [key, value] of Object.entries(params ?? {})) {
    if (value === undefined || value === null || value === '') continue;
    url.searchParams.set(key, String(value));
  }
  return url.toString();
}

export function errorKeyFor(status: number): string {
  if (status === 0) return 'ERRORS.NETWORK';
  if (status === 400) return 'ERRORS.INVALID';
  if (status === 404) return 'ERRORS.NOT_FOUND';
  if (status === 409) return 'ERRORS.CONFLICT';
  if (status === 413) return 'ERRORS.TOO_LARGE';
  if (status === 401 || status === 403) return 'ERRORS.FORBIDDEN';
  if (status >= 500) return 'ERRORS.SERVER';
  return 'ERRORS.UNKNOWN';
}

export async function apiGet<T>(
  path: string,
  params?: QueryParams,
  signal?: AbortSignal,
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(buildUrl(path, params), {
      method: 'GET',
      headers: { Accept: 'application/json' },
      // La sesión del login con Keycloak viaja en cookie.
      credentials: 'include',
      signal,
    });
  } catch (cause) {
    if (cause instanceof DOMException && cause.name === 'AbortError') throw cause;
    throw new ApiError('network unreachable', 0, errorKeyFor(0));
  }

  const payload = (await response.json().catch(() => null)) as AscendEnvelope<T> | null;

  if (!response.ok) throw apiErrorFrom(payload, response);

  if (!payload || payload.status !== 'success') {
    throw new ApiError('malformed envelope', response.status, 'ERRORS.UNKNOWN');
  }

  return payload.data;
}

/**
 * GET de un recurso que NO viene en la envoltura JSON (el markdown de `formato=md` es `text/markdown`
 * a secas). Un error sí llega como JSON del hub y se normaliza igual que en `apiGet`.
 */
export async function apiGetText(
  path: string,
  params?: QueryParams,
  signal?: AbortSignal,
): Promise<string> {
  let response: Response;
  try {
    response = await fetch(buildUrl(path, params), {
      method: 'GET',
      headers: { Accept: 'text/markdown, text/plain;q=0.9' },
      credentials: 'include',
      signal,
    });
  } catch (cause) {
    if (cause instanceof DOMException && cause.name === 'AbortError') throw cause;
    throw new ApiError('network unreachable', 0, errorKeyFor(0));
  }
  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as AscendEnvelope<unknown> | null;
    throw apiErrorFrom(payload, response);
  }
  return response.text();
}

/** El `ApiError` de una respuesta rechazada, con el texto, los motivos y el código del hub. */
export function apiErrorFrom(
  payload: AscendEnvelope<unknown> | null,
  response: Pick<Response, 'status' | 'statusText'>,
): ApiError {
  return new ApiError(
    errorMessageOf(payload, response.statusText),
    response.status,
    errorKeyFor(response.status),
    errorDetailsOf(payload),
    payload && payload.status === 'error' ? (payload.code ?? '') : '',
  );
}

/** El texto de un error del hub: `error` (lo normal), `message` o `detail`. */
export function errorMessageOf(
  payload: AscendEnvelope<unknown> | null,
  fallback: string,
): string {
  if (payload && payload.status === 'error') {
    return payload.error ?? payload.message ?? payload.detail ?? fallback;
  }
  return fallback;
}

/** Nombre de la cookie CSRF del hub (`CSRF_COOKIE_NAME`): no es la `csrftoken` de Django. */
export const CSRF_COOKIE = 'hub_csrftoken';

/** El valor de una cookie dentro de un `document.cookie`. */
export function readCookie(cookies: string, name: string): string {
  for (const part of cookies.split(';')) {
    const [key, ...rest] = part.trim().split('=');
    if (key === name) return decodeURIComponent(rest.join('='));
  }
  return '';
}

export type SendMethod = 'POST' | 'PATCH' | 'PUT' | 'DELETE';

/**
 * Escritura al hub: JSON o `FormData` (el zip), con la sesión y el CSRF.
 *
 * La cookie CSRF la entrega `GET /auth/me/`; sin ella el hub rechaza con 403 las
 * escrituras hechas con sesión (con el hub abierto no hace falta, y se manda igual).
 * Un `FormData` no lleva `Content-Type`: el navegador pone el boundary.
 */
export async function apiSend<T>(
  method: SendMethod,
  path: string,
  body?: Record<string, unknown> | FormData,
  signal?: AbortSignal,
): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  const csrf = readCookie(document.cookie, CSRF_COOKIE);
  if (csrf) headers['X-CSRFToken'] = csrf;
  if (body && !(body instanceof FormData)) headers['Content-Type'] = 'application/json';

  let response: Response;
  try {
    response = await fetch(buildUrl(path), {
      method,
      headers,
      credentials: 'include',
      body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (cause) {
    if (cause instanceof DOMException && cause.name === 'AbortError') throw cause;
    throw new ApiError('network unreachable', 0, errorKeyFor(0));
  }

  // 204 (cerrar sesión) no trae cuerpo: no hay envoltura que leer.
  if (response.status === 204) return undefined as T;

  const payload = (await response.json().catch(() => null)) as AscendEnvelope<T> | null;
  if (!response.ok) throw apiErrorFrom(payload, response);
  if (!payload || payload.status !== 'success') {
    throw new ApiError('malformed envelope', response.status, 'ERRORS.UNKNOWN');
  }
  return payload.data;
}

/** URL absoluta del login con Keycloak; `next` es la ruta del front a la que volver. */
export function keycloakLoginUrl(next = '/'): string {
  return buildUrl('/auth/keycloak/login/', { next });
}

/** `/healthz/` vive fuera de `/services/apis/`: es la sonda del proceso. */
export async function apiHealthz<T>(signal?: AbortSignal): Promise<T> {
  const response = await fetch(`${origin()}/healthz/`, {
    headers: { Accept: 'application/json' },
    signal,
  });
  const payload = (await response.json()) as AscendEnvelope<T>;
  if (payload.status !== 'success') {
    throw new ApiError('healthz down', response.status, 'ERRORS.SERVER');
  }
  return payload.data;
}

/** Tope de páginas: 50 x 50 = 2 500 filas. Más que eso es un error de uso. */
const MAX_PAGES = 50;

/**
 * Recorre un listado paginado hasta agotarlo.
 *
 * Se pagina con `page=N` en vez de seguir el `next` que devuelve DRF: ese
 * `next` es absoluto y lo construye Django con su propio host, que detrás del
 * proxy de desarrollo no es el origen del navegador.
 */
export async function apiGetAll<T>(
  path: string,
  params?: QueryParams,
  signal?: AbortSignal,
): Promise<T[]> {
  const collected: T[] = [];
  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const chunk = await apiGet<Paginated<T>>(path, { ...params, page }, signal);
    collected.push(...chunk.results);
    if (!chunk.next) break;
  }
  return collected;
}
