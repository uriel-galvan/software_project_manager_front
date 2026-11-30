export declare class ApiError extends Error {
    readonly status: number;
    /** Clave i18n con la que la UI traduce el fallo. */
    readonly i18nKey: string;
    constructor(message: string, status: number, i18nKey: string);
}
export type QueryParams = Record<string, string | number | boolean | undefined | null>;
export declare function apiGet<T>(path: string, params?: QueryParams, signal?: AbortSignal): Promise<T>;
/** `/healthz/` vive fuera de `/services/apis/`: es la sonda del proceso. */
export declare function apiHealthz<T>(signal?: AbortSignal): Promise<T>;
/**
 * Recorre un listado paginado hasta agotarlo.
 *
 * Se pagina con `page=N` en vez de seguir el `next` que devuelve DRF: ese
 * `next` es absoluto y lo construye Django con su propio host, que detrás del
 * proxy de desarrollo no es el origen del navegador.
 */
export declare function apiGetAll<T>(path: string, params?: QueryParams, signal?: AbortSignal): Promise<T[]>;
