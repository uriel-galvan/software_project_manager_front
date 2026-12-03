# Validación de la Fase 1

## Estado de la Entrega

Propuesta y prototipo preparados para revisión. **43 comprobaciones Playwright aprobadas, cero fallas en la ejecución final.** La aprobación visual del usuario sigue pendiente; superar las pruebas no cierra por sí solo la fase de diseño.

Se incorporó la referencia `ASCEND_Apps_Front` y la separación solicitada entre documentación técnica y manuales con administración de plantillas. No se modificó código de `src`, configuración de APIs, permisos reales ni dependencias del producto.

## Comprobaciones Ejecutadas

| Comprobación | Resultado |
|---|---|
| TypeScript del prototipo: `node node_modules/typescript/bin/tsc --project docs/ux/fase-1/tsconfig.json` | Aprobada |
| Playwright + Edge: `node docs/ux/fase-1/validar.mjs` | 43 aprobadas, 0 fallidas |
| TypeScript del frontend existente: `npm run typecheck` | Aprobada durante esta fase |
| Suite existente: `npm test -- --reporter=dot` | 59 pruebas aprobadas en 9 archivos |
| Inspección visual de capturas | Realizada en catálogo, técnica, endpoint, manuales, plantillas y gestión; escritorio/tablet/móvil y ejemplo oscuro |

El script usa Playwright instalado en `%TEMP%/api-hub-ux-test-tools` y Edge. El prototipo se sirve mediante Vite en `http://localhost:5174/docs/ux/fase-1/prototipo.html`. Las pruebas vigilan que no se hagan llamadas a `/services/apis/` ni peticiones de escritura.

Resultados estructurados: [resultados.json](resultados.json).

## Cobertura

- Catálogo → servicio → endpoint → consumidores.
- Restauración de búsqueda, equipo y orden al volver con Atrás.
- Enlaces directos a filtros y contrato.
- Búsqueda con texto, cierre mediante Escape y devolución del foco.
- Técnica → módulo → nota técnica → endpoint, sin plantillas mezcladas en ese recorrido.
- Manuales → lectura y plantillas → ámbito → detalle → administración simulada.
- Entorno global y destino técnico de ZIP coherentes.
- Archivo inválido, error persistente y corrección mediante archivo válido de ejemplo.
- Confirmación de cambio de entorno con archivo pendiente: cancelar conserva; aceptar descarta y cambia destino.
- Acceso de consulta sin administración ni envío habilitados; fixtures con códigos y helpers actuales.
- Edición simulada de servicio y resultado visible.
- Carga, vacío, error y falta de permiso en cinco áreas.
- Identidad correcta de los tres servicios seleccionables.
- Etiquetas, un `main`, salto al contenido y revisión de estado activo.
- Traducción al inglés, equivalencia de claves ES/EN y ausencia de hex en CSS de componentes.
- Siete pantallas por tres anchos: 390, 768 y 1440 px; sin desbordamiento global ni controles principales fuera del ancho disponible.
- Menú móvil, selección de módulos y cierre del diálogo de navegación.
- Texto ampliado al 200 % en cuatro pantallas sin desbordamiento global. Esta comprobación usa `body.style.zoom`; no sustituye probar todas las opciones de zoom y tamaño de texto de cada navegador.
- Tema oscuro y contraste del texto de los controles de cabecera en ambos temas.
- Ausencia de excepciones JavaScript y llamadas de negocio durante los recorridos.

## Fallas, Correcciones y Pruebas de Regresión

| ID | Falla y evidencia previa | Causa | Corrección | Verificación final |
|---|---|---|---|---|
| R01 | Escenarios contaminados por modal o estado de la prueba anterior; `resultados-iniciales.json` | Navegación sólo por hash conservaba el documento anterior | Aislar cada escenario mediante navegación previa a `about:blank` | Suite completa, sin contaminación |
| R02 | Selectores de prueba no encontraban algunos campos por su etiqueta exacta | Etiqueta envolvente con texto de opciones y nombres accesibles ambiguos | Nombres accesibles explícitos y textos externalizados | F1-02, 07, 09, 13 |
| R03 | Escape con búsqueda escrita no cerraba el diálogo | El campo de búsqueda podía consumir Escape para limpiar texto | Manejar Escape en el diálogo y devolver el foco mediante el modal nativo | F1-04; falló antes y pasa después |
| R04 | Seleccionar Registry Hub mostraba Help Desk | Ficha de ejemplo con identidad fija | Resolver identidad desde el servicio de la ruta | F1-12 prueba los tres servicios |
| R05 | Pestañas iniciales sin estado activo | El estado por defecto no se comunicaba a navegación | Usar pestaña efectiva inicial y `aria-current` | Navegación técnica/servicio; F1-21 para manuales/plantillas |
| R06 | Texto blanco sobre fondo blanco en botones y selects de la cabecera; contraste 1:1 | Controles heredaban el texto de la barra de marca | Color propio `--cp-text-primary` en los controles, conservando tokens | F1-20 falla antes y pasa después en claro/oscuro |
| R07 | Manuales y Plantillas sin pestaña seleccionada | Enlaces simples sin indicación de ubicación | Propiedad `isCurrent` en el enlace reutilizable | F1-21 falla antes y pasa después |
| R08 | Riesgo de perder preparación al cambiar de entorno | Cambio global sin política de borrador | Confirmación del archivo pendiente; conservar o descartar según elección | F1-22, ambos caminos aprobados |

Los defectos R03–R07 pertenecían al prototipo, no se atribuyen al producto real. R08 demuestra la solución propuesta a una fricción de la auditoría; todavía no cambia el formulario real.

El cambio de requisitos del usuario produjo además pruebas específicas de separación técnica/manuales (F1-05/06), i18n (F1-14/15) y capacidades existentes (F1-09). No se mantuvieron expectativas de una navegación ya descartada.

### Historial de Ejecuciones

- `resultados-iniciales.json`: primera propuesta previa a la referencia ASCEND; contiene fallas de interacción y aislamiento. No representa la versión actual.
- `resultados-intermedios.json`: 26 aprobadas y 2 fallidas en la propuesta anterior.
- `resultados-prevalidacion-visual.json`: nueva estructura ASCEND, 40 aprobadas; la revisión visual posterior encontró cobertura faltante.
- `resultados-fallas-visuales.json`: 41 aprobadas y 2 fallidas después de añadir las regresiones visuales.
- `resultados.json`: ejecución final de 43 aprobadas y cero fallidas tras corregirlas y repetir toda la suite.

## Evidencia Visual

| Pantalla | Escritorio | Móvil |
|---|---|---|
| Catálogo | [1440 px](evidencia/services-1440.png) | [390 px](evidencia/services-390.png) |
| Servicio | [1440 px](evidencia/service-1440.png) | [390 px](evidencia/service-390.png) |
| Endpoint | [1440 px](evidencia/endpoint-1440.png) | [390 px](evidencia/endpoint-390.png) |
| Técnica | [1440 px](evidencia/technical-1440.png) | [390 px](evidencia/technical-390.png) |
| Manuales | [1440 px](evidencia/manuals-1440.png) | [390 px](evidencia/manuals-390.png) |
| Plantillas | [1440 px](evidencia/templates-1440.png) | [390 px](evidencia/templates-390.png) |
| Gestión | [1440 px](evidencia/manage-1440.png) | [390 px](evidencia/manage-390.png) |

También se generaron las variantes de 768 px y [Técnica en modo oscuro](evidencia/technical-dark-1440.png).

Comparación de la falla visual corregida en el prototipo: [antes](evidencia/header-antes-correccion.png) y [después](evidencia/services-1440.png). La comparación es de esa falla concreta, no una comparación de producto implementado contra producción.

Las imágenes `docs-*.png` son históricas de la propuesta anterior; la pantalla final de gestión utiliza el prefijo `manage-`.

## Límites y Pendientes

- No se ejecutaron cargas reales, publicación, rotación/revocación de tokens ni cambios de permisos.
- La política de capacidades real sigue siendo responsabilidad del backend; las fixtures sólo prueban presentación con los helpers vigentes.
- La validación del ZIP sólo comprueba extensión en el prototipo. Tamaño, contenido, importación y estados del worker se prueban en fase 6.
- La definición JSON de plantillas y las revisiones del manual son bocetos de interacción, sin escrituras ni validación de negocio.
- No se probaron lectores de pantalla con usuarios reales ni se realizó una certificación de accesibilidad.
- La aplicación Angular de referencia se revisó en código, no en un navegador ejecutándola.
- No hay capturas «después» del producto real porque esta fase todavía no lo modifica.
- Falta revisión guiada y aprobación del diseño antes de pasar a implementar el producto.
