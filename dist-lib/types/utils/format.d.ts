/** Formato de números, fechas y volúmenes. Locale del ecosistema: es-MX. */
export declare const LOCALE = "es-MX";
/** 184203 → "184.2k". El exacto va en el `title`, nunca en la celda. */
export declare function compactNumber(value: number | null | undefined): string;
export declare function exactNumber(value: number | null | undefined): string;
/** Moneda del estándar: $1,234.00 */
export declare function currency(value: number): string;
/** Fecha del estándar: dd/MM/yyyy */
export declare function formatDate(iso: string | null | undefined): string;
export declare function formatDateTime(iso: string | null | undefined): string;
export interface RelativeParts {
    /** Clave i18n con plural resuelto por i18next. */
    key: 'COMMON.REL_MINUTES' | 'COMMON.REL_HOURS' | 'COMMON.REL_DAYS' | 'COMMON.REL_NEVER';
    count: number;
}
/** Devuelve las piezas, no el texto: quien traduce es el componente. */
export declare function relativeParts(iso: string | null | undefined, now?: number): RelativeParts;
export declare function daysSince(iso: string | null | undefined, now?: number): number;
/** 0.0234 → "2.3 %" */
export declare function percentage(ratio: number): string;
export declare function initialOf(text: string): string;
