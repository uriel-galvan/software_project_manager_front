# Plan: estado compartido del front con Zustand

## Objetivo
Que las pantallas lean y escriban el estado compartido (entorno, catálogo, grafo,
módulos seleccionados, filtros) desde un store, sin pasar props de pantalla en
pantalla ni depender de un `Context` que repinta a todos los consumidores.

## Punto de partida (verificado en el código)
- `HubContext.tsx`: un solo contexto con catálogo, grafo, salud, `me`, `windowDays`,
  `notify` y `openHealthPanel`. Lo leen 47 llamadas a `useHub()`.
- Cualquier cambio del contexto repinta a todos sus consumidores.
- Estado local que se pierde al cambiar de pantalla: `DataModelPage` (`filters`,
  `selected`, `openModuleKey`), `DataModulePage` (`selected`, `tab`).
- La ruta y el entorno viven en el hash de la URL (`useHashRoute`, `useRouteQuery`).
- `HubShell.tsx` tiene 324 líneas (límite 300): se aprovecha para repartirlo.

## Principios
1. **El hash sigue mandando** para lo compartible por enlace (ruta, entorno,
   servicio, módulo). El store lo refleja; nunca lo reemplaza.
2. **Un store por tema**, cada uno en su archivo y de menos de 300 líneas.
3. **Selectores siempre** (`useX(s => s.campo)`); nada de leer el store completo.
4. **Tipado estricto**, sin `any`; acciones tipadas en la misma interfaz.
5. **Sin romper nada a medias**: `useHub()` se conserva como fachada hasta que
   la última pantalla migre.
6. i18n, tokens `--cp-*` y accesibilidad no cambian: esto no toca la interfaz.

## Stores previstos (`src/stores/`)
| Store | Contiene | Vive en |
|---|---|---|
| `hubStore` | catálogo, grafo, salud, no resueltos, `me`, `windowDays`, estado de carga/error, `reload` | memoria |
| `uiStore` | tema, menú abierto, panel de salud abierto, avisos (`notify`) | memoria + tema en localStorage |
| `selectionStore` | servicio activo, módulos seleccionados, modelo seleccionado, pestaña de módulo, módulo abierto, filtros del modelo de datos | memoria, sincronizado con hash |
| `dataModelStore` | caché del inventario/ERD por servicio+entorno (evita recargar al volver) | memoria |

## Fases (una a la vez; pruebas verdes antes de pasar a la siguiente)
**F0 — Infraestructura.** Dependencia `zustand` (hecha), carpeta `src/stores/`,
helper de pruebas que reinicia stores entre tests. Sin cambios visibles.

**F1 — `hubStore` + fachada.** El hook que hoy carga con `useAsync` escribe en
`hubStore`; `useHub()` pasa a leer del store (misma forma de retorno) y
`HubProvider` solo dispara la carga. Cero cambios en las 47 llamadas.
Pruebas: carga, cambio de entorno (no pisa datos viejos), `reload`, error.

**F2 — `uiStore` (hecha).** `notify`, `openHealthPanel`, menú y tema salen de props y
del `HubShell`. Se reparte `HubShell` para quedar bajo 300 líneas.

**F3 — `selectionStore` (hecha en memoria; sincronía con el hash queda para F3b).** Módulos seleccionados, modelo, pestaña y filtros
del modelo de datos pasan al store; middleware pequeño que lee/escribe el hash.
Las pantallas de Datos y Código dejan de recibirlos por props y no pierden la
selección al cambiar entre «Código» y «Datos». Pruebas del round-trip con el hash.

**F4 — Cachés de datos (hecha para Datos: `dataCacheStore` + `useCachedAsync`, TTL 60 s, revalidación en segundo plano, invalidación por servicio tras asignar módulo; el grafo de código queda para después).** `dataModelStore` (y luego grafo de código) con clave
servicio+entorno e invalidación explícita; las pantallas dejan de repetir fetch.

**F5 — Retiro del andamiaje.** *(hecha)* `useHub()` se sustituyó por selectores
(`src/stores/hubSelectors.ts`) en las 47 pantallas; `HubContext` eliminado y la carga
inicial la dispara `useHubBootstrap` desde `App`.

## Riesgos y cómo se cubren
- **Datos viejos al cambiar de entorno:** el store guarda el entorno de cada carga
  y descarta respuestas que no coinciden (mismo `AbortController` de hoy).
- **Bucle hash ⇄ store:** el store solo escribe el hash si el valor cambió, y el
  hash solo escribe el store si difiere del actual.
- **Pruebas que comparten estado:** cada test reinicia los stores.
- **Tamaño de archivos:** un store por archivo; si uno crece, se parte por tema.

## Fuera de alcance
TanStack Query (caché de servidor genérica) y Redux. Se reevalúa tras F4 si las
cachés a mano resultan repetitivas.

## Criterio de cierre de cada fase
`tsc -b` limpio, `vitest` verde, sin hex fuera de `tokens.css`, pruebas de i18n
intactas, y comprobación visual de las pantallas tocadas.
