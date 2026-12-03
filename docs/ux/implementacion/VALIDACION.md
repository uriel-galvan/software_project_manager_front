# Implementación del Rediseño UX/UI

Actualización del 3 de diciembre: se ejecutó la validación autenticada y de escrituras con backend real, con limpieza comprobada. Resultados y pendiente externo de logout: [validación de fase 7](../fase-7/VALIDACION.md). El resto de este documento conserva la evidencia de la entrega del 1 de diciembre.

Fecha: 1 de diciembre de 2026. Referencia visual: `ASCEND_Apps_Front` y la skill local [ascend-standards](C:/Users/uriel.hernandez/.claude/skills/ascend-standards/SKILL.md).

El usuario autorizó implementar la propuesta. Los cambios están en el frontend del producto. El prototipo de `fase-1` queda como evidencia de diseño.

## Cambios Entregados

| Área | Cambio y razón para el usuario |
|---|---|
| Navegación | Menú lateral en escritorio y menú modal en móvil. Documentación Técnica contiene Endpoints, Módulos y Notas Técnicas. Manuales y Guías agrupa lectura y Plantillas. Gestión Documental separa entrega, cobertura, historial e integración MCP. Esto permite empezar por la tarea y el tipo de contenido. |
| Compatibilidad | Se conservan enlaces de servicios, endpoints, dependencias, notas, manuales, revisiones y plantillas. Las nuevas entradas globales seleccionan servicio sin inventar contratos de backend. |
| Catálogo y servicio | Tablas HTML semánticas, ordenación con botones, enlaces nativos y desplazamiento horizontal dentro de la tabla. Los filtros y el orden sobreviven a volver desde un detalle. |
| Documentación técnica | Módulos se reconoce por sus tipos existentes, incluyendo `modulo` y `module`. Las notas desconocidas y sin servicio siguen accesibles. La búsqueda normaliza acentos y las listas largas permiten mostrar más resultados sin ocultar la advertencia de truncamiento del servidor. |
| Manuales | Lectura o revisión como acción principal; administración agrupada en un bloque desplegable. La búsqueda usa la capacidad existente de buscar contenido publicado y lo explica; servicio, consulta, estado y paginación quedan en la URL. |
| Plantillas | Entrada junto a los manuales, manteniendo selección de servicio, ámbitos, versiones, permisos, validación JSON y acciones existentes. Se protege el borrador al cerrar el formulario. |
| Métricas | Un fallo de consumidores deja valores desconocidos y ofrece reintento. La documentación del endpoint sigue disponible aunque falle su información de tráfico. El periodo de consumidores se identifica como el informado por su API, sin atribuirle la ventana del grafo. |
| Calidad documental | El listado distingue «Sin Resumen» de ausencia comprobada de documentación. El detalle contempla resumen, descripción y caso de uso para su indicador. |
| Entrega de ZIP | Destino vinculado al entorno global, servicio y modo explícitos; arrastrar o seleccionar archivo; errores visibles; archivo conservado tras rechazo; seguimiento visible. Cambiar de pestaña conserva el archivo y abandonar la tarea exige confirmar si hay un archivo pendiente. |
| Formularios | Errores persistentes en creación de servicio y edición de ficha; confirmación de descarte en los formularios modificados. Configuración de frontend en Administración, con consulta de información disponible desde el servicio. |
| Accesibilidad | Un único `main`, salto al contenido, navegación por teclado, foco al cambiar de pantalla, foco contenido y restaurado en modales, nombres accesibles explícitos, estado de ordenación y selección. |
| Sistema visual | Tokens existentes `--cp-*`, Verdana, densidad compacta ASCEND, estados y foco consistentes. Controles táctiles mayores en móvil, filtros que se acomodan al ancho y columnas apiladas. ES/EN y temas claro/oscuro conservados. |

## Alcance Técnico

No se añadieron dependencias de ejecución ni se modificó `package.json`. Se reutilizaron los componentes y helpers de permisos existentes. Las peticiones de negocio del rediseño mantienen sus rutas y parámetros, salvo el uso de filtros ya admitidos por el listado de manuales. Los parámetros nuevos del hash son estado de interfaz, no campos nuevos enviados a la API.

Se conservaron los cambios locales previos relativos a niveles de escritores, hosts por entorno y enlaces de notas. Su inventario inicial está en [baseline.json](baseline.json).

Durante el trabajo aparecieron cambios de integración de accesos/Keycloak. El usuario confirmó que otra sesión los está terminando. Esos cambios tienen autoría y alcance separados: las modificaciones de autenticación, API de accesos y permisos que se vean en el diff completo del workspace no forman parte del rediseño. La validación de esta entrega no certifica esa integración.

## Resultados de Pruebas

- Vitest: **72 pruebas aprobadas en 13 archivos**, incluyendo las pruebas existentes del workspace. Registro: [pruebas-unitarias.txt](pruebas-unitarias.txt).
- TypeScript: comprobación sin errores. Registro: [typecheck.txt](typecheck.txt).
- Compilación de producción: correcta. Registro: [build.txt](build.txt). Vite informa un chunk principal superior a 500 kB; queda como oportunidad de dividir la carga por rutas, sin ocultar la advertencia ni añadir dependencias.
- Navegador: **53 comprobaciones aprobadas, 0 fallidas y 0 excepciones JavaScript**. El resultado final y cada escenario se guardan en [resultados.json](resultados.json). Se ejecuta Edge mediante Playwright sobre la aplicación React real, con API interceptada.
- Consulta sin sesión al backend disponible: [entorno-real/resultados.json](entorno-real/resultados.json). No se envían escrituras ni se concede acceso; se usa la preferencia existente para suprimir el inicio automático en esa pestaña de pruebas.

Los escenarios de navegador cubren catálogo → servicio → endpoint, documentación y contrato, salida de dependencias, persistencia con Atrás, separación de contenidos, lectura de manual y revisión, versiones de plantilla, presentación con perfil de consulta, errores y recuperación de métricas, carga/error de notas, catálogo vacío, ZIP inválido, envío y seguimiento simulado, rechazo y reintento, protección de borradores, foco, menú móvil, ES/EN y tema oscuro. También comprueban siete pantallas a 390, 768 y 1440 píxeles.

**Las operaciones de escritura se interceptan antes de llegar al servidor.** Los ejemplos de creación rechazada y carga procesada verifican presentación y comportamiento del frontend, no el procesamiento real del backend. No se ejecutó publicación real de manuales, rotación/revocación de tokens ni administración real de accesos.

### Relación con las Fases del Plan

| Fase | Evidencia de la entrega |
|---|---|
| 1. Propuesta | Prototipo y 43 comprobaciones documentadas en `../fase-1/VALIDACION.md`. |
| 2. Datos y estados | N06–N10 y N13–N14: errores diferenciados, documentación disponible y métricas recuperables. |
| 3. Componentes | A01, A03, A05–A07 y F05–F08: teclado, foco, selectores, modales y validación de formularios. |
| 4. Navegación | Pruebas unitarias de rutas y navegación; N01–N03, N12, A02 y A08. |
| 5. Endpoint | N01, N07–N08 y N11; capturas y límites del detalle en los tres tamaños. |
| 6A. Entrega documental | F01–F04, F09–F10: destino, archivo inválido, archivo conservado, carga y seguimiento simulados. |
| 6B. Manuales y plantillas | N03–N05, N12 y F08; pruebas existentes de lectura, acciones y definición JSON. |
| 6C. Administración | F05–F07; helpers y pruebas existentes de permisos, niveles y administración. |
| 7. Integración | Suite completa de 72 pruebas unitarias, 53 de navegador, TypeScript, build y 42 capturas. Los límites de entorno real se mantienen explícitos. |

Las comprobaciones de rutas y tipos se ejecutaron durante la implementación; la suite final repite los recorridos integrados después de las correcciones. Esta tabla identifica la cobertura obtenida y no implica que se hayan ejecutado todos los escenarios reales de backend previstos en el plan.

## Ciclo de Fallas, Corrección y Regresión

| Hallazgo | Impacto | Corrección | Regresión y evidencia |
|---|---|---|---|
| Nuevas rutas no reconocidas | Alto: no se podía entrar a las nuevas áreas | Ampliar parseo y serialización conservando rutas anteriores | `useHashRoute.test.ts`: primero 2 fallos y después aprobadas las rutas y consultas. |
| Selector global sin nombre exacto estable | Medio: navegación asistida y automatización ambiguas | `aria-label` explícito para entorno; también para selector de servicio | F01/F02. Resultado fallido inicial en [resultados-primera-ejecucion.json](resultados-primera-ejecucion.json). |
| Fuente de iconos pendiente o bloqueada causaba desbordamiento | Alto en móvil, transversal | Reservar y acotar el tamaño del icono, sin esconder el desbordamiento global de la página | A05 bloquea la fuente; matriz V comprueba 21 combinaciones. Capturas iniciales en `fallas/`. |
| Pestañas del endpoint excedían el ancho móvil | Alto: controles fuera del área visible | Permitir que las pestañas se acomoden en varias líneas | V endpoint 390 px, además de pruebas de cambio de sección. |
| Salir de dependencias hacia Contrato perdía la sección | Medio: obligaba a repetir la acción | Transportar la sección al construir la ruta de destino | N11 comprueba URL y sección activa. |
| Selección de servicio/filtros quitaba el indicador activo del menú | Medio: se perdía la orientación | Comparar el apartado, independientemente de los filtros, y mantener contexto durante lectura | Dos nuevas pruebas unitarias primero fallidas; después corregidas. A08 comprueba el menú renderizado. |
| Selector de archivo recortado dentro de la tarjeta móvil | Medio: control y nombre parcialmente ocultos | Limitar el ancho del input y permitir encoger el área de arrastre | A07 comprueba límites del input, área de arrastre y tarjeta. |
| Prueba del tema buscaba un texto que no correspondía a la traducción vigente | Falla del test | Usar la traducción existente «Light / dark mode» | A03 repetida con selector correcto. No se cambió el texto del producto para satisfacer el test. |

Además de los fallos observados durante ejecución, N06–N08, N13–N14, F02 y F04–F10 verifican los riesgos identificados en la auditoría y los comportamientos modificados. Los fallos de compilación transitorios de la sesión paralela se volvieron a comprobar tras su integración; no se eliminaron archivos ni se suprimieron controles de tipos.

## Comparación Visual

Se levantó una copia temporal del commit `12870982e4a9831660270244ec3de06b1385502d` en otro puerto, sin reemplazar el workspace. Las capturas de comparación usan el mismo navegador, fixtures y resoluciones. Las rutas se corresponden por tarea; Módulos y Plantillas tienen una nueva entrada global.

**Límite de la línea base:** ese commit no incluye los cambios locales que el usuario ya tenía al empezar. Por ello es una comparación contra HEAD, no una reconstrucción exacta de todos sus archivos iniciales. Las capturas anteriores realizadas con el backend real se conservan en `antes/`, pero no se presentan como pares equivalentes porque cambiaron sesión y datos.

| Pantalla | Antes, HEAD | Después, implementación |
|---|---|---|
| Catálogo, escritorio | [Antes](antes-head/servicios-1440.png) | [Después](despues/servicios-1440.png) |
| Servicio, escritorio | [Antes](antes-head/servicio-1440.png) | [Después](despues/servicio-1440.png) |
| Módulos, escritorio | [Antes](antes-head/modulos-1440.png) | [Después](despues/modulos-1440.png) |
| Manuales, escritorio | [Antes](antes-head/manuales-1440.png) | [Después](despues/manuales-1440.png) |
| Plantillas, escritorio | [Antes](antes-head/plantillas-1440.png) | [Después](despues/plantillas-1440.png) |
| Gestión, móvil | [Antes](antes-head/gestion-390.png) | [Después](despues/gestion-390.png) |
| Endpoint, móvil | [Antes](antes-head/endpoint-390.png) | [Después](despues/endpoint-390.png) |

El inventario completo de 42 capturas está en [capturas.json](capturas.json). Se revisaron visualmente capturas de escritorio y móvil, además de las comprobaciones automáticas de límites.

## Reproducir

```powershell
npm test
npm run typecheck
npm run build
# Con Vite en http://localhost:5174 y Edge instalado:
node scripts/ux-browser-check.mjs
```

El script busca Playwright en `%TEMP%/api-hub-ux-test-tools/node_modules/playwright/index.mjs`. También admite la ruta de su módulo mediante `PLAYWRIGHT_MODULE` y el origen mediante `APP_URL`. Si no está disponible, instalarlo fuera del proyecto con `npm install --prefix "$env:TEMP/api-hub-ux-test-tools" --no-save playwright`.

Para repetir la comparación, ejecutar Vite sobre una copia de HEAD en `http://127.0.0.1:5175` y `node scripts/ux-visual-compare.mjs`. El origen de la copia se puede cambiar mediante `BASELINE_URL`.

## Validaciones que Requieren un Entorno Integrado

Quedan fuera de la evidencia obtenida: acceso real de perfiles autenticados con la nueva integración, procesamiento real de ZIP por el worker, publicación/revisión de manuales con datos reales, rotación de tokens, y prueba con lectores de pantalla o usuarios representativos. No se declara certificación WCAG ni se equipara una fixture de permisos con una prueba de autorización del servidor.

El rediseño está implementado y sus recorridos controlados se han probado. La aceptación funcional del entorno autenticado debe realizarse cuando termine la integración paralela.
