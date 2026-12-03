# Revisión UX/UI: navegación confusa

**Fecha:** 3 de diciembre de 2026
**Estado:** A1–A7, B1, B2, B3 (parcial) y B4 implementados (ver secciones al final). Nada está commiteado.
**Origen:** el usuario reportó que la interfaz se siente confusa y de navegación compleja.

## Alcance y límites de esta revisión

- Se revisó el código de navegación: [AppNavigation.tsx](../../../src/components/layout/AppNavigation.tsx), [HubShell.tsx](../../../src/features/shell/HubShell.tsx), [TopBar.tsx](../../../src/components/layout/TopBar.tsx).
- Se revisaron las capturas reales de la fase 7 en [docs/ux/fase-7/capturas/](../fase-7/capturas/): servicios, servicio, endpoint, módulos, manuales y gestión (1440 px).
- **No se levantó la app ni se probó con usuarios.** Los datos de las capturas son de `dev`. Las conclusiones son hipótesis a contrastar, igual que los perfiles del [plan UX/UI](../../../PLAN_IMPLEMENTACION_UX_UI.md).
- La separación en cuatro áreas (Servicios; Documentación Técnica; Manuales y Guías; Gestión Documental) fue solicitada en la fase 1. Cualquier cambio debe conservarla o aprobarse explícitamente.

## Diagnóstico

### Causa principal: demasiados caminos al mismo contenido

1. **Navegación triplicada.** Endpoints, Módulos y Notas Técnicas aparecen en el sidebar, como pestañas de la página y en los breadcrumbs. Lo mismo ocurre con Manuales y Plantillas. No queda claro cuál señal manda.
2. **Dos modelos de organización en conflicto.** Por tipo (Documentación Técnica, Manuales, Gestión) y por servicio (la ficha tiene pestañas Endpoints, Dependencias, Manuales y Guías, Módulos, Administración). El mismo endpoint o manual se alcanza por tres rutas: global, servicio y buscador.
3. **Nombres que se pisan.**
   - Documentación Técnica, Notas Técnicas, Módulos, Endpoints y Cobertura Técnica son casi sinónimos.
   - "Módulos" es la página de Notas con un filtro. En la captura, el chip dice "Todas (363)" y el cuerpo "0 de 0 resultados / No hay notas con estos filtros".
   - "Gestión Documental" es cargar ZIP, cobertura, historial e integración MCP, pero el nombre sugiere administrar documentos.
   - "Accesos" (permisos de personas) está bajo Gestión Documental sin relación temática.
   - "Escritores MCP" e "Integración MCP" son jerga interna.
4. **Entorno global poco visible.** Es un `<select>` pequeño que cambia todo el contenido (en `prod` el catálogo queda vacío) y no hay indicador visual fuerte. En Gestión hay un segundo "Entorno del catálogo" que parece independiente del global.
5. **Jerarquía ambigua del sidebar.** Los grupos "padre" son enlaces, no solo encabezados. "Ayuda y Referencia" (Estados, Sistema) está colapsado en letra diminuta y expone páginas de desarrollo y diseño a cualquier usuario.

### Problemas de interfaz observados en las capturas

| Pantalla | Problema |
|---|---|
| Endpoint | Markdown sin renderizar en el resumen (`**Uso.**`, backticks). |
| Servicios / ficha | Texto placeholder visible: "TODO: confirmar el equipo dueño del servicio". |
| Servicios | Texto pegado en "Sin instrumentar": "40falta manifest". |
| Varias | Jerga sin explicar: "Período informado por el API", "Procedencia" (`operation_id`, `shape`, `inbound_label`), "Salud del Dato: sin reporte", "falta manifest". |
| Ficha de servicio | 131 endpoints en una tabla plana, con columnas casi vacías (Consum. en 0, otras en gris). |
| Gestión | "Entorno del catálogo" parece editable; el aviso azul repite la ayuda; input de archivo nativo sin estilo. |
| Manuales | Requiere pulsar "Buscar guías"; el resultado repite "Borrador" dos veces. |
| Módulos | El estado vacío no explica por qué está vacío con 363 notas disponibles. |

## Propuesta

### A. Rápidos (bajo riesgo, sin cambiar rutas)

1. Renderizar el markdown en el resumen del endpoint.
2. Corregir el espaciado de "Sin instrumentar".
3. Ocultar o rotular como "Sin dato" los textos `TODO:` provenientes de datos.
4. Explicar el estado vacío de Módulos y **verificar si el filtro tiene un defecto** (chips con 363 y resultados 0). Hoy es solo una sospecha.
5. Distinguir el entorno por color en la barra superior (dev, staging, prod).
6. Sacar Estados y Sistema del flujo de usuario, o limitarlos a administradores.
7. Renombrar "Gestión Documental" por algo que describa la acción (p. ej. "Cargar documentación") y mover "Accesos" a un bloque de Administración. **Requiere confirmar el nombre con el usuario.**

### B. Estructurales (los que más reducen la complejidad)

1. **Un solo nivel de navegación.** Sidebar con cuatro entradas planas y subsecciones solo como pestañas dentro de cada página (o la alternativa inversa). Conserva la separación de la fase 1.
2. **Una sola página de Notas con filtros** en lugar de "Módulos" y "Notas Técnicas" por separado.
3. **Servicios como entrada principal:** desde la ficha se llega a endpoints, manuales y módulos del servicio; lo global queda para buscar entre servicios.
4. **Ficha de servicio más corta:** resumen arriba (salud, consumidores, dependencias) y endpoints agrupados por tag y colapsables.

### Orden recomendado

Primero A1–A7, después B1. B2–B4 se evalúan tras ver el efecto de B1.

## Riesgos y decisiones abiertas

- B1, B2 y B3 cambian rutas y enlaces. Hay que conservar los hashes actuales (enlaces compartidos en Slack) o definir redirecciones.
- A7 y B1 modifican la estructura aprobada en la fase 1; requieren aprobación.
- Por la política del plan, cada cambio necesita prueba de regresión y capturas antes/después a 390, 768 y 1440 px (`npm run typecheck`, `npm test`, `npm run build`).
- Los puntos de esta lista son hipótesis. Conviene validarlos con usuarios reales antes de B2–B4.

## Implementación de A1–A7 (3 de diciembre de 2026)

| # | Resultado | Cambio |
|---|---|---|
| A1 | Hecho | El resumen y el caso de uso del endpoint se pintan con `MarkdownView` (ya existente, sin inyectar HTML). |
| A2 | Hecho | Separación de 13 px entre "Llamadas" y "falta manifest" en la tabla Sin instrumentar. |
| A3 | Hecho | Los textos `TODO:` / "por confirmar" del equipo se muestran como "—" en catálogo, ficha y filtro de equipos (`src/utils/placeholder.ts`). El formulario de administración conserva el valor original para poder corregirlo en el origen. |
| A4 | Hecho | **No era un defecto del filtro.** El hub entrega máx. 300 notas y el tipo se filtra en el cliente; las 2 notas de módulo no venían en esas 300 (338 son de endpoint). Ahora se explica el caso ("el hub entregó 300 de 363 y 2 de este tipo no están en esa lista parcial; elige un servicio"). También se traduce el tipo `indice`. |
| A5 | Hecho | Franja y selector de entorno con color: dev naranja (`--cp-warning`), staging celeste (`--cp-info`), prod verde (`--cp-success`). |
| A6 | Hecho | "Ayuda y Referencia" (Estados, Sistema) solo para administradores en el menú. **Las rutas siguen abiertas por URL**; no se cambió ningún permiso. |
| A7 | Hecho | "Gestión Documental" pasa a **"Cargar Documentación"** (EN: "Upload Documentation"); "Accesos" queda bajo el encabezado "Administración" (solo administradores) y su miga de pan ahora es Administración / Accesos (antes caía en "Servicios"). |

### Decisiones que conviene confirmar

- **Nombre de A7.** "Cargar Documentación" fue mi propuesta; la página también incluye cobertura, historial y MCP. Si prefieres otro nombre solo cambia `UX.MANAGEMENT` en `ux.es.json` / `ux.en.json`.
- **A6.** Esconder Estados y Sistema solo del menú no impide abrirlas por enlace directo. Si se quiere restringirlas de verdad, es un cambio de permisos y requiere autorización.
- **A5.** Prod en verde y dev en naranja es una convención mía; cámbiala en `src/styles/layout.css` si el equipo usa otra.

### Pruebas ejecutadas

- `npm run typecheck`: sin errores.
- `npm test`: 81 pruebas aprobadas (72 previas + 9 nuevas: `placeholder.test.ts`, `notesOmittedByTruncation` en `noteFilters.test.ts` y regresión de markdown). Las nuevas fallaron antes de implementar y pasan después.
- `npm run build`: correcto.
- Navegador (Edge, API interceptada con los fixtures existentes, 1440 y 390 px): 18/18 comprobaciones aprobadas (sin asteriscos/backticks, sin `TODO:`, color por entorno, nombres de menú y miga, menú móvil sin desbordamiento, nota truncada explicada, separación de columnas).
- **No ejecutado / preexistente:** `npm run check:docs` tiene 2 fallos de login que ya ocurrían antes de estos cambios (verificado con el árbol limpio); `npm run smoke` requiere el backend real. No se probaron datos reales del hub ni capturas comparativas antes/después en 768 px.

## Implementación de B1: un solo nivel de navegación (3 de diciembre de 2026)

**Qué cambió.** El menú lateral y el menú móvil ya no repiten como subenlaces lo que las pestañas de cada página ya ofrecen. Quedan estas entradas, todas al mismo nivel:

1. Servicios
2. Documentación Técnica (pestañas dentro: Endpoints, Módulos, Notas Técnicas)
3. Manuales y Guías (pestañas dentro: Manuales, Plantillas)
4. Cargar Documentación
5. Administración → Accesos (solo administradores)
6. Ayuda y Referencia → Estados, Sistema (solo administradores, colapsado)

**Qué no cambió.** Ninguna ruta ni hash: los enlaces compartidos siguen abriendo lo mismo. La separación en áreas de la fase 1 se conserva. No se tocó ningún permiso.

**Cómo se resolvió "activo".** Con un solo nivel, el apartado padre queda activo mientras estés en cualquiera de sus pestañas, filtros o páginas de detalle (endpoint, dependencias, nota, plantilla, guía). `isNavigationLinkActive` en `src/utils/navigation.ts` se simplificó a ese criterio y perdió las ramas de subapartados.

**Pruebas.**
- `npm run typecheck`: sin errores. `npm run build`: correcto.
- `npm test`: 82 pruebas aprobadas. En `navigation.test.ts` las pruebas de "subapartado activo" se reemplazaron por tres que fijan el criterio nuevo (padre activo con pestañas/filtros, activo en detalle, y no activo en otra área).
- Navegador (Edge, API con fixtures, 1440/768/390 px): 27/27 comprobaciones. Incluyen: menú sin subenlaces, pestañas alcanzables desde cada área, padre activo en cada pestaña, hashes `/technical?section=modules`, `/notes`, `/templates`, `/services/<slug>/endpoints/<id>` y `/dependencies` activando el padre correcto, y sin desbordamiento horizontal a 390 px.
- Capturas "después" generadas (1440, 768 y 390 px). No existen capturas "antes" de estos tamaños; la política del plan las pide.

**Riesgo conocido.** Quien antes llegaba a Módulos o Plantillas con un clic desde el menú ahora necesita dos (área + pestaña). La pestaña está en la parte superior de la página, pero conviene confirmarlo con una persona real antes de B2–B4. La pantalla `notes` (ruta `/notes`, a la que se llega desde migas y enlaces de servicio) no muestra las pestañas de Documentación Técnica; su miga de pan sí enlaza de vuelta.

## Implementación de B2: una sola página de Notas (3 de diciembre de 2026)

**Qué cambió.**
- Documentación Técnica pasa de tres pestañas a dos: **Endpoints** y **Notas Técnicas**. "Módulos" ya no es una página aparte: es el filtro de tipo "Módulo" de la lista de notas (el mismo que ya existía como chip).
- Solo hay una lista de notas. Antes existían dos copias: la de la pestaña y la pantalla suelta `/notes`, que no tenía pestañas. Esa pantalla se eliminó (`ScreenName 'notes'`) y sus enlaces caen en la lista única, con las pestañas visibles. Con eso se cierra el pendiente de B1 sobre `/notes` sin pestañas.
- La lista de notas usa `h2` y no `h1`: la página ya tiene el título "Documentación Técnica" (antes había dos `h1`).
- La pestaña Módulos de la ficha de un servicio abre la lista única con `type=modulo` y el servicio ya filtrados.
- Las migas de una nota quedan Documentación Técnica / Notas Técnicas / `<nota>` y la intermedia vuelve a la lista.

**Compatibilidad de enlaces (ninguno se rompe).**

| Enlace de antes | Ahora |
|---|---|
| `/dev/technical?section=modules[&service=…&q=…]` | Abre Notas Técnicas con "Módulo" preseleccionado; conserva los filtros |
| `/dev/notes` | Se reescribe a `/dev/technical?section=notes` |
| `/dev/services/<slug>/notes` | Se reescribe a `/dev/technical?section=notes&service=<slug>` |
| `/dev/notes/<slug-de-nota>` | Sin cambio (detalle de nota) |

Los filtros del enlace (`?q=…`) se suman al alias y mandan sobre él. `useHashRoute.ts` reescribe la URL con `history.replaceState` y avisa con un `hashchange` para que la lista relea sus filtros. Al probarlo en navegador salió un fallo real: pegar `/notes` con la app abierta dejaba la lista con filtros viejos; está corregido.

**No cambió.** Ningún permiso, endpoint de API ni contrato. El texto de `section=modules` sigue entendiéndose, aunque ya no se genera.

**Pruebas.**
- `npm run typecheck`: sin errores. `npm run build`: correcto.
- `npm test`: 87 aprobadas (82 previas + 5 nuevas en `useHashRoute.test.ts`: alias, mezcla de filtros, enlace de Módulos de antes, nota individual y ruta canónica; se retiró `notes` de las pruebas de `navigation.test.ts`).
- Navegador (Edge, fixtures, 1440/768/390 px): 35/35. Incluye pestañas sin Módulos, filtro Módulo, un solo `h1`, los cuatro enlaces antiguos, ficha de servicio → Módulos, migas de nota y sin desbordamiento horizontal.
- `scripts/ux-browser-check.mjs` actualizado: A02 y A08 buscaban "Módulos" como enlace del menú (ya roto desde B1) y N03 sigue válido. Se comprobaron esos tres flujos por separado, **sin ejecutar el script completo** porque reescribe la evidencia en `docs/ux/implementacion/`.
- Capturas "después" generadas; no hay "antes" de estos tamaños.

**Riesgos conocidos.**
- El filtro "Módulo" solo aparece si el hub entregó notas de ese tipo. Si no hay, el chip no existe (antes la pestaña existía vacía). A4 ya explica el caso de las 300 notas truncadas.
- Los textos de documentación vieja (`docs/ux/fase-7`, `VALIDACION.md`) siguen hablando de una pantalla "Módulos"; son evidencia histórica y no se tocaron.
- `docs/ux/implementacion/capturas.json` y `scripts/ux-visual-compare.mjs` / `ux-integration-check.mjs` usan `?section=modules`: funciona por el alias.

## Implementación de B3: la ficha del servicio contiene sus notas (3 de diciembre de 2026)

**Alcance acordado en la práctica.** B3 en el plan ("Servicios como entrada principal") es amplio. Se implementó solo el punto donde la ficha rompía su propia regla: las pestañas Endpoints, Dependencias y Manuales se quedaban dentro del servicio, pero la de notas sacaba a la persona a la página global de Documentación Técnica y se perdía la cabecera del servicio. No se movió ni se quitó nada de lo global (sigue siendo el lugar para buscar entre servicios).

**Qué cambió.**
- La pestaña "Módulos" de la ficha pasa a llamarse "Notas Técnicas" y abre la lista **dentro de la ficha**: `#/<env>/services/<slug>?tab=notes`, con cabecera, salud y pestañas visibles. Ya no se pre-filtra por "Módulo" (el chip sigue disponible); muestra todas las notas del servicio.
- `NotesPage` recibe `isServiceLocked`: dentro de la ficha oculta el selector de servicio, porque ya está acotado.
- Al cambiar de pestaña en la ficha se descartan `q` y `type` (`serviceTabSearch`). Antes `q` viajaba entre pestañas y la búsqueda de notas habría filtrado endpoints.
- La ficha técnica (`/technical?section=endpoints&service=…`) sigue sin pestaña de notas y ignora `tab=notes`.
- Se eliminó la prop `onOpenNotes` de `ServiceDetailPage`, `TechnicalPage` y `HubShell`.

**Enlaces.** Ninguno se rompe. `/services/<slug>/notes` (alias de B2, antes `technical?section=notes&service=<slug>`) ahora se reescribe a `services/<slug>?tab=notes`, y conserva `q`/`type` del enlace. `/notes` (sin servicio) sigue yendo a la lista global. Quien ya tenga pegado `technical?section=notes&service=<slug>` sigue viendo la lista global filtrada, que es una vista válida.

**Migas y menú de una nota (cierre de B3).** La lista de la ficha enlaza cada nota con `?from=<servicio>`. Con ese origen, las migas son Servicios / servicio / Notas Técnicas / nota (la tercera vuelve a `services/<slug>?tab=notes`) y el menú marca Servicios. Sin `from` (lista global, enlaces compartidos, MCP) todo queda como en B2: Documentación Técnica / Notas Técnicas / nota. `from` es solo contexto de navegación; no cambia qué nota se carga ni los permisos.

**No cambió.** Permisos, API y contratos.

**Pruebas.**
- `npm run typecheck`: sin errores. `npm run build`: correcto. `npm test`: 92 aprobadas (87 + pruebas de `serviceTabSearch`, del alias a la ficha, del origen `from` y de la zona activa del menú).
- Navegador (Edge, fixtures, 1440/768/390 px): 47/47. Incluye pestaña "Notas Técnicas", cabecera visible, URL en la ficha, sin selector de servicio, Servicios activo en el menú, un solo `h1`, solo notas del servicio, filtros en la URL, descarte de `q`/`type` al volver, pestaña desconocida, ficha técnica, alias `/services/<slug>/notes` (también pegado con la app abierta, sin filtros viejos), migas y menú de una nota desde la ficha y desde la lista global, y la miga que vuelve a la ficha.
- Regresión B2 (34 comprobaciones; se retiró la de "ficha → Módulos" y se actualizó la del alias, ambas cambiadas por diseño) y flujos A02/A08/N03 del script de validación: correctos.
- Capturas "después": 1440/768/390 px. No hay "antes".

**Riesgos conocidos.**
- El origen `from` solo existe si la nota se abre desde la ficha. Si alguien copia el enlace de la nota desde la barra de direcciones, el destinatario también verá las migas de Servicios (es lo esperado: es el mismo contexto).
- B3 completo (que desde la ficha se llegue a *todo* lo del servicio, incluidas plantillas) no se abordó: las plantillas siguen bajo "Manuales y Guías".
- Fixtures, no datos reales.

## Implementación de B4: ficha de servicio más corta (3 de diciembre de 2026)

**Alcance.** Solo la pestaña Endpoints de la ficha (y la ficha de Documentación Técnica, que reutiliza la misma pantalla). No cambia rutas, permisos ni contratos de la API. Todo se calcula en el navegador con los datos que la ficha ya cargaba.

**Qué cambia.**
- **Resumen arriba:** cinco cifras antes de los filtros: Endpoints, Sin Documentar, Deprecados, Servicios que lo Consumen y Servicios que Usa. "Sin Documentar" aplica ese filtro con un clic; las dos de servicios abren la pestaña Dependencias. La salud ya estaba en la cabecera y no se repite.
- **Endpoints agrupados por etiqueta**, en la misma tabla (un solo encabezado y las mismas columnas), con un botón por grupo (`aria-expanded`). Los grupos salen **colapsados** y muestran su nombre y cuántos endpoints tienen. Un endpoint con varias etiquetas va en la primera; los grupos van por nombre y "Sin Etiqueta" al final.
- **Cuándo se abre todo solo:** con cualquier filtro activo o cuando hay un solo grupo no hay nada que plegar, así que todo queda abierto y se ocultan Expandir/Contraer. Con el filtro de etiqueta activo, el grupo es esa etiqueta aunque no sea la primera del endpoint.
- **Lista plana:** el botón "Ver Lista Plana" / "Agrupar por Etiqueta" alterna la vista y queda en la URL (`?view=list`), así que sobrevive a recargar y se puede compartir. Agrupada es la vista por defecto.
- El orden elegido (consumidores, llamadas, path) se aplica dentro de cada grupo.

**Código.** `src/utils/endpointGroups.ts` (agrupación, con pruebas), `ServiceSummary.tsx`, `EndpointListToolbar.tsx` y `useEndpointList.ts` (filtrado, orden, tráfico y conteos que estaban dentro de la página). `ServiceDetailPage.tsx` bajó de 314 a 258 líneas, por debajo del límite de 300. Textos nuevos en `ux.es.json` y `ux.en.json`; estilos con tokens `--cp-*` en `layout.css`.

**Pruebas.**
- `npm run typecheck` limpio, `npm test` 96/96 (4 nuevas de agrupación), `npm run build` correcto.
- Navegador (Edge, API con fixtures, 1440/768/390 px): 67/67 comprobaciones nuevas. Cubren el resumen, el orden de los grupos, colapsado por defecto, abrir uno, Expandir/Contraer Todo, lista plana y su persistencia al recargar, el filtro "Sin Documentar", limpiar filtros, ir a Dependencias, abrir un endpoint desde un grupo, un solo grupo, servicio sin endpoints, la ficha técnica y ausencia de desbordamiento o errores de página.
- Regresión: B3 47/47 y B2 34/34.
- Para esto se agregó la opción `manyEndpoints` a `scripts/ux-fixtures.mjs` (siete endpoints, etiquetas mezcladas, uno deprecado, aristas del grafo). Sin esa opción los fixtures son los de siempre.

**Riesgos conocidos.**
- Con grupos colapsados la tabla solo tiene encabezado y filas de grupo, así que el ancho de las columnas cambia un poco al expandir.
- Al abrir un endpoint y volver con "atrás", los grupos vuelven a salir colapsados: el estado abierto/cerrado no se guarda en la URL.
- El tráfico (consumidores y llamadas) se sigue pidiendo para todos los endpoints visibles, estén o no desplegados. B4 no cambia el rendimiento.
- Las etiquetas vienen del catálogo; un servicio sin etiquetas muestra un solo grupo "Sin Etiqueta" abierto, como la tabla de antes.
- Probado con fixtures, no con las 131 filas reales de un servicio; las capturas son solo "después".

## Seguimiento

- [x] Aprobar el alcance (A).
- [x] Implementar A1–A7 con pruebas.
- [ ] Confirmar el nombre de A7 y los colores de A5.
- [ ] Capturas antes/después a 390, 768 y 1440 px con datos reales.
- [x] Implementar B1 con pruebas y capturas ("después").
- [ ] Probar B1 con una persona real (¿se encuentra Módulos/Plantillas sin el subenlace?).
- [x] Decidir si la pantalla `notes` debe mostrar las pestañas de Documentación Técnica (resuelto en B2: ya no hay pantalla aparte).
- [x] Implementar B2 con pruebas y capturas ("después").
- [ ] Probar B2 con una persona real (¿se encuentra "Módulo" como filtro?).
- [x] Implementar B3 (notas dentro de la ficha del servicio) con pruebas y capturas ("después").
- [x] `/services/<slug>/notes` apunta a la ficha y las migas de una nota abierta desde ella vuelven a la ficha.
- [x] Implementar B4 (resumen arriba y endpoints agrupados por etiqueta) con pruebas y capturas ("después").
- [ ] Probar B4 con datos reales (servicio de ~130 endpoints) y con una persona: ¿el colapsado por defecto ayuda o estorba?
