# Fase 1 · Diseño Objetivo de API Hub

**Estado: propuesta ajustada a los estándares ASCEND y a la separación solicitada por el usuario. Pendiente de revisión visual y aprobación final.** No modifica el código del producto, contratos, permisos ni datos de negocio.

## Abrir la Propuesta

Con el servidor Vite del proyecto activo (`npm run dev`), abrir:

<http://localhost:5174/docs/ux/fase-1/prototipo.html>

Es un prototipo aislado bajo `docs/ux/fase-1`, con datos ficticios. Sus guardados y cargas son simulaciones sin llamadas de API. Los controles de Vista y Acceso Simulado pertenecen a la revisión y no son funciones nuevas del producto. La aplicación real continúa en su entrada habitual.

El prototipo utiliza React, TypeScript y react-i18next ya presentes en el proyecto. No añade dependencias al producto ni cambia `package.json`. Usa ES/EN externalizados, los tokens existentes y las funciones actuales de permisos con fixtures, no comparaciones de roles.

## Fuentes de Referencia

Referencia indicada por el usuario: `C:/Users/uriel.hernandez/Documents/codigo/ASCEND_Apps_Front`.

| Fuente inspeccionada | Decisión que sustenta |
|---|---|
| `CLAUDE.md`, reglas UI/UX | Verdana, cuerpo y tablas compactos de 11 px, encabezados Title Case, números a la derecha, estados centrados |
| `src/styles.css` | Paleta CalidadPRO/ASCEND y nombres `--cp-*` |
| `src/theme.scss` | Superficies, alturas compactas, bordes y estados |
| `src/app/shell/apps-shell.component.*` y `apps-shell.config.ts` | Shell persistente, marca ASCEND, herramientas globales y contenido contextual |
| `src/app/shell/apps-sidebar-tree.ts` | Navegación lateral organizada por contexto |
| Spec de Carga de Certificados QM de 15/07/2026 | Adaptar estructura y UX a la estética ASCEND, sin copiar otro sistema visual |
| Skill local `C:/Users/uriel.hernandez/.claude/skills/ascend-standards/SKILL.md` | i18n, tipado, permisos y tokens, incluso en prototipos |
| `references/frontend-standards.md`, secciones 6, 7, 8 y 18 | Tipografía, paleta unificada, tablas, filtros y responsividad |

La aplicación de referencia se inspeccionó en código; no estaba ejecutándose en `localhost:4200`. No se instaló su stack Angular ni se modificó ese repositorio. API Hub conserva React: se adopta el lenguaje visual, no Angular ni su autenticación.

La verificación de sincronización automática del skill no pudo ejecutarse: el entorno Windows dispone del lanzador WSL, pero no de `/bin/bash`. Se usaron los documentos locales disponibles y no se modificó la configuración de sincronización.

## Objetivos por Tarea

| Perfil hipotético | Tarea | Respuesta del diseño |
|---|---|---|
| Desarrollo | Encontrar una API, contrato y consumidores | Área técnica, enlaces directos y relaciones entre endpoint, módulo y nota |
| Responsable técnico | Evaluar impacto y confiabilidad | Consumidores, cobertura parcial y frescura visibles; error distinto de cero |
| Usuario de un sistema | Consultar instrucciones de uso | Manuales separados de endpoints y detalles de implementación |
| Responsable de manuales | Revisar contenido y mantener plantillas | Lectura, revisiones y administración de plantillas dentro del mismo dominio |
| Responsable documental | Cargar contenido y comprobar resultado | Gestión Documental diferenciada de la consulta |
| Administrador de servicio | Mantener configuración, hosts y tokens | Administración contextual, con permisos vigentes |

Son hipótesis derivadas de la auditoría, pendientes de contrastar con usuarios reales. La separación técnica/manuales y la referencia ASCEND son requisitos expresos del usuario.

## Nueva Organización de la Información

```text
ASCEND / API Hub
├── Servicios
│   ├── Catálogo
│   └── Servicio
│       ├── Resumen
│       ├── Endpoints y Dependencias
│       ├── Acceso a Documentación Técnica del Servicio
│       ├── Acceso a Manuales del Servicio
│       └── Administración: ficha / frontend / alias de red / tokens
├── Documentación Técnica
│   ├── Endpoints: documentación / contrato / consumidores
│   ├── Módulos: responsabilidades / notas / endpoints relacionados
│   └── Flujos y Glosario Técnico
├── Manuales y Guías
│   ├── Manuales: lectura / vigencia / revisiones / acciones autorizadas
│   └── Plantillas
│       ├── Del Servicio / Del Hub
│       └── Detalle / definición JSON / versiones / administración autorizada
├── Gestión Documental
│   ├── Entregar ZIP
│   ├── Cobertura Técnica
│   ├── Historial de Cargas e Informes
│   ├── Integración MCP
│   └── Escritores MCP (según permisos)
└── Ayuda y Referencia: Estados / Sistema
```

Se elimina la agrupación ambigua «Conocimiento» de la propuesta anterior. La barra lateral ofrece destinos estables y secciones explícitas. Las migas indican ubicación; las pestañas sólo cambian aspectos de la entidad actual.

La separación es de navegación y presentación. No convierte notas en guías ni mueve registros entre APIs. Las notas de tipo `endpoint`, `modulo`, `flujo` o `glosario` conservan su identidad y contrato; las guías conservan sus revisiones, vigencia y acciones. Tipos desconocidos o notas sin atribución no se descartan: tendrán una categoría técnica adicional en la implementación.

## Alcance y Conservación de Funcionalidad

- Endpoints, dependencias, grafo, contratos y metadatos siguen disponibles.
- Módulos se construye sobre el tipo y los campos de las notas actuales; no se inventa un API de módulos.
- Los manuales mantienen las acciones de publicación, descarte, confirmación, obsolescencia, capturas y PDF.
- Plantillas mantiene ámbito hub/servicio, definición JSON, versiones y permisos diferenciados.
- Entregar ZIP sigue usando la misma importación: separar áreas no fragmenta paquetes ni cambia Fusionar/Reemplazar.
- El entorno del catálogo OpenAPI es explícito; no se cambia silenciosamente el alcance de notas, manuales o plantillas. Cada consulta conserva los filtros actuales del API, incluidos los de entorno que ya existan.
- La búsqueda global conserva el alcance real de endpoints y guías publicadas. No se promete búsqueda de todas las notas mediante un API que no la ofrece.
- La configuración de frontend del servicio permanece accesible dentro de Administración, sin eliminar capacidades.
- Los enlaces actuales continúan funcionando. Los hashes del prototipo son de demostración y no sustituyen las rutas del producto.

## Pantallas y Decisiones de UX

### Servicios y Ficha

Filtros con etiquetas sobre el contenido, recuento, limpieza y tabla compacta. Volver desde un servicio conserva contexto. Los servicios sin instrumentación siguen accesibles.

La ficha orienta mediante resumen y accesos separados a APIs, módulos y manuales. La administración se presenta sólo cuando el permiso real la permite. La selección conserva la identidad del servicio; no se abren fichas genéricas con otro nombre.

El boceto reduce columnas para revisar jerarquía, no elimina las actuales de consumidores, dependencias o llamadas. La implementación ofrecerá la información completa mediante tabla expandida o selección de columnas aprobada.

### Documentación Técnica

Endpoints, Módulos y Flujos/Glosario son destinos distintos. Un módulo enlaza a su nota técnica y a endpoints relacionados; el endpoint puede volver al módulo. Esto evita buscar arquitectura entre manuales de usuario.

El endpoint prioriza propósito, contrato y consumidores. Procedencia y datos secundarios permanecen accesibles. Cobertura incompleta aparece antes de interpretar llamadas; error, desconocido y cero tienen representaciones distintas. No se modifican umbrales de salud ni ventanas de backend desde el diseño.

### Manuales y Plantillas

La lectura precede a la gestión de revisiones y estados. La administración de plantillas pertenece a Manuales y Guías, con selector de ámbito y acceso a definición y versiones. No se mezcla con schemas de endpoints ni con escritores MCP.

El prototipo muestra el recorrido de selección, lectura, revisión y edición simulada de plantilla. La validación real del JSON y del ciclo de publicación se probará en sus módulos durante la fase 6.

### Gestión Documental

Separa entrega de contenido, cobertura, historial e integración. El formulario presenta servicio, destino OpenAPI, modo, zona de arrastre, archivo seleccionado y resultado cercano. No obliga a un asistente de varios pasos para una carga simple.

El cambio de entorno con archivo pendiente solicita confirmación. Cancelar conserva archivo y destino; aceptar descarta la preparación y cambia el destino. Es una decisión propuesta de interacción, sin ejecutar entregas reales.

## Sistema de Diseño ASCEND

| Elemento | Aplicación |
|---|---|
| Familia | Verdana universal, también en rutas y código |
| Cuerpo y tablas | 11 px, interlineado 1.5; párrafos 1.6 |
| Título de página | 32 px escritorio; adaptación a 24 px móvil |
| Secciones / títulos de panel | Escala 24 / 18 px del estándar |
| Sidebar | Elementos 14 px; subelementos 13 px |
| Navegación y etiquetas | Migas 13 px, pestañas y botones 14 px |
| Inputs | 28 px de alto como referencia compacta existente; área táctil ampliada en móvil |
| Tabla de escritorio | Cabecera y fila base de 20 px, texto 11 px, alineación por tipo |
| Colores | Tokens existentes: primario `--cp-primary-500`, marca `--cp-brand`, superficies y estados `--cp-*` |
| Legibilidad | Neutrales más oscuros del mismo sistema para texto necesario; el atenuado no oculta información esencial |
| Componentes | Bordes discretos, superficies claras y navegación activa azul; nada de paletas externas |
| Internacionalización | react-i18next y JSON ES/EN, incluyendo validación, ayudas y nombres accesibles |
| Estado de acceso | Fixtures con capacidades del contrato actual y helpers reales; sin comparar nombres de rol |

Los colores de componentes sólo consumen variables. El prototipo importa `src/styles/tokens.css` sin modificarlo. El texto de controles sobre la barra de marca requiere contraste propio, no heredar el blanco de la cabecera.

El tamaño fijo 220×320 del estándar corresponde a tarjetas de métricas, no se aplica a formularios o documentos completos; éstos necesitan crecer con su contenido. La tabla compacta de escritorio se convierte en filas legibles en móvil. Estas adaptaciones se documentan y se revisan como parte de esta propuesta.

No se incorpora Angular Material, `@ascend/shell-ui`, Bootstrap ni librerías de formularios al producto en esta fase. El shell Angular sirve de referencia; la implementación posterior reutilizará componentes React y los controles existentes.

## Adaptación y Accesibilidad

| Referencia | Comportamiento |
|---|---|
| 1440 px | Sidebar visible, tabla compacta, paneles secundarios cuando aportan contexto |
| 768 px | Sidebar mediante menú; paneles apilados; misma navegación disponible |
| 390 px | Menú modal con foco nativo, filtros apilados, metadatos dentro de fila y controles táctiles |

Se comprueban nombres accesibles, un `main`, salto al contenido, foco tras navegación, cierre y retorno del diálogo, estado activo, ES/EN, temas y texto ampliado. Las pruebas automáticas no equivalen a una certificación completa ni a observación de usuarios con lectores de pantalla.

Los estados de carga, vacío, error y sin permiso tienen casos propios y salida. La carga no muestra ausencia definitiva de datos. La barra de controles de revisión está claramente separada del producto propuesto.

## Decisiones que Deben Revisarse Antes de Implementar el Producto

| ID | Decisión | Situación |
|---|---|---|
| D01 | Restaurar filtros, orden y pestañas con Atrás y enlaces | Propuesta, probada en el prototipo |
| D02 | Destino ZIP sincronizado y confirmación si existe archivo pendiente | Propuesta, probada en el prototipo |
| D03 | Protección general de borradores en formularios | Pendiente de diseño detallado; no implementada en el producto |
| D04 | Ventanas temporales efectivas de consumidores | Depende de verificar contrato; sin cambios de API |
| D05 | Separar Técnica de Manuales/Plantillas y adoptar referencia ASCEND | Dirección expresamente solicitada; detalle visual pendiente de revisión |
| D06 | Configuración frontend dentro de administración contextual | Conservar funciones y permisos, revisar ubicación final |
| D07 | Entorno predeterminado | Se conserva el actual hasta decidir expresamente un cambio |

El estándar de posiciones se considera como requisito de arquitectura. API Hub ya posee un contrato de capacidades diferente; esta fase reutiliza sus helpers y no migra autenticación ni inventa `pos_index`. Una integración con posiciones requiere autorización y trabajo específico de backend.

## Pruebas y Evidencia

- `node docs/ux/fase-1/validar.mjs`: recorridos con Playwright y Edge.
- `node node_modules/typescript/bin/tsc --project docs/ux/fase-1/tsconfig.json`: tipado del prototipo.
- `npm run typecheck` y `npm test`: comprobaciones del frontend existente.
- Resultados finales: `resultados.json`. Historial de fallas y correcciones: `VALIDACION.md`.
- Capturas: `evidencia/`, con nombres por pantalla y ancho.

Playwright se instaló fuera del repositorio en `%TEMP%/api-hub-ux-test-tools`, sin modificar dependencias del producto. El script admite `PLAYWRIGHT_MODULE` y `PROTOTYPE_URL` para reproducirse en otra máquina.

## Revisión Guiada Pendiente

1. Servicios → Help Desk → Endpoints → Contrato → Consumidores.
2. Documentación Técnica → Módulos → Nota Técnica → Endpoint relacionado.
3. Manuales y Guías → Manual → Revisiones.
4. Manuales y Guías → Plantillas → Ámbito → Detalle → Administración simulada.
5. Gestión Documental → ZIP → Destino → Archivo → Resultado simulado.
6. Repetir con acceso de consulta, estados de error/carga y tamaño móvil.

Validar vocabulario, ubicación de cada tarea y claridad de la separación. Registrar observaciones; cada falla produce corrección y prueba de regresión antes de repetir el recorrido. No se considera aprobado por silencio ni por superar pruebas automáticas.
