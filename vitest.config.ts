import { defineConfig } from 'vitest/config';
import { fileURLToPath, URL } from 'node:url';

/**
 * Pruebas del front (plan de guías, D8). Archivo aparte de `vite.config.ts` para no
 * arrastrar el proxy de desarrollo. Las utilidades puras se prueban en `node`; si un
 * componente necesita DOM, ese archivo declara su propio entorno.
 *
 * Errores que ninguna prueba detectó: `src/**\/__tests__/regresiones.test.ts`.
 */
export default defineConfig({
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
    environment: 'node',
  },
});
