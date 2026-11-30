/**
 * i18n del hub. Español por defecto, inglés como segundo idioma.
 * Ningún literal visible vive en un componente.
 */
import i18n from 'i18next';
export declare const SUPPORTED_LANGUAGES: readonly ["es", "en"];
export type Language = (typeof SUPPORTED_LANGUAGES)[number];
export declare function setLanguage(language: Language): void;
export default i18n;
