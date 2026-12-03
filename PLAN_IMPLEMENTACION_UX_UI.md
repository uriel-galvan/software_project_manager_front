# Plan de implementación del rediseño UX/UI

## Estado y objetivo

**Estado:** rediseño implementado y validación integrada ejecutada el 3 de diciembre de 2026. Se verificaron sesión corporativa, consultas y escrituras reales en `helpdesk`, con limpieza de todos los recursos de prueba. El desfase temporal del JWT fue corregido con autorización y sus pruebas pasaron. El cierre completo de la fase 7 depende del registro de la URI de retorno de logout en Keycloak. Evidencia: [validación de fase 7](docs/ux/fase-7/VALIDACION.md).

- [x] Fase 1: propuesta y prototipo realizados.
- [x] Implementación del rediseño en los módulos del frontend realizada.
- [x] Validación controlada del frontend: 72 pruebas unitarias y 53 comprobaciones de navegador aprobadas; TypeScript y compilación correctos.
- [x] Decisiones, regresiones y capturas antes/después documentadas en [el informe de validación](docs/ux/implementacion/VALIDACION.md).
- [x] Validación autenticada de lecturas, pantallas y escrituras con backend/worker reales, seguida de limpieza verificada.
- [x] Matriz adicional de accesos: 14 comprobaciones de interfaz aprobadas y 10 de límites anónimos contra el backend real.
- [x] Tolerancia temporal de cinco segundos autorizada y aplicada; 62 pruebas de Keycloak/login y 7 regresiones aisladas aprobadas, con reingreso real comprobado.
- [ ] Fase 7: registrar `http://10.44.1.196:5174/` como URI de retorno de logout del cliente `ASCEND_ApiDocs` en Keycloak y repetir el cierre completo. **Pendiente por indicación del usuario el 3 de diciembre de 2026.**

Transformar API Hub en un producto empresarial intuitivo, consistente, accesible y adaptable, conservando su funcionalidad.

Este plan parte de la auditoría del frontend y de la inspección de pantallas reales. Los perfiles y prioridades de uso son hipótesis pendientes de contrastar con usuarios; no se han realizado entrevistas ni estudios de uso.

## Restricciones

- Conservar reglas de negocio, permisos, contratos de API y comportamientos funcionales, salvo autorización explícita para cambiarlos.
- Presentar por separado cualquier cambio funcional necesario, incluyendo persistencia del contexto, protección de borradores y comportamiento del entorno de entrega.
- Reutilizar componentes existentes cuando sea conveniente y evitar dependencias innecesarias.
- Mantener el código modular, legible y mantenible.
- Respetar los cambios locales preexistentes y no sobrescribir trabajo ajeno.
- Realizar operaciones de escritura de negocio únicamente en un entorno y con datos de prueba adecuados. No usar producción para probar cargas, publicación, rotación o revocación.
- Documentar las decisiones importantes y sus implicaciones.

## Política obligatoria de pruebas y corrección

**Todas las fases incluyen pruebas. No se avanza a la siguiente fase con fallas pendientes en el alcance de la entrega.** Las pruebas se eligen según el resultado de la fase: revisión de prototipos en diseño, pruebas automatizadas de comportamiento en implementación y comprobaciones visuales e interactivas cuando correspondan.

### Ciclo ante cualquier falla

1. Registrar la falla: fase, escenario, pasos, datos de prueba, entorno, resultado esperado y resultado obtenido. Adjuntar evidencia cuando corresponda.
2. Reproducirla e identificar la causa antes de darla por resuelta.
3. Crear una prueba de regresión basada en la falla concreta. Siempre que sea posible, automatizarla y comprobar que falla con el comportamiento defectuoso antes de aplicar la corrección.
4. Corregir la causa. No relajar las expectativas de la prueba para aceptar el defecto.
5. Ejecutar nuevamente la prueba de regresión y comprobar que pasa.
6. Ejecutar las pruebas relacionadas y los controles obligatorios de la fase para detectar efectos secundarios.
7. Si vuelve a fallar o aparece otro defecto, repetir el ciclo y añadir o ajustar la cobertura del escenario descubierto.
8. Registrar la evidencia final y cerrar la falla únicamente cuando las comprobaciones pertinentes pasen.

Si la falla ya cuenta con una prueba, ampliarla con el caso que escapó a la cobertura o añadir una prueba específica. No crear duplicados que no aporten protección adicional.

Si una falla visual o de interacción no puede automatizarse de forma fiable, definir un caso manual reproducible con criterio de aceptación, tamaño de pantalla y evidencia antes/después. Volver a ejecutarlo tras la corrección. No declarar validado un escenario que no se pudo ejecutar.

### Condiciones para cerrar una fase

- Criterios de aceptación satisfechos.
- Pruebas previstas ejecutadas y aprobadas.
- Cada falla encontrada tiene corrección y prueba de regresión verificadas.
- Pruebas relacionadas sin regresiones.
- Evidencia y decisiones documentadas.
- Sin cambios de negocio, permisos o contratos no autorizados.

Una limitación de herramientas o del entorno se registra como validación pendiente, nunca como prueba aprobada. Si impide comprobar un criterio requerido, no se declara cerrada la fase.

## Línea base

Antes de implementar, registrar el estado del repositorio, las comprobaciones disponibles y capturas de las pantallas prioritarias con tamaños y datos reproducibles.

Resultados observados durante la auditoría:

- TypeScript: comprobación sin errores observados.
- Vitest: 59 pruebas aprobadas en nueve archivos.
- Las pruebas existentes usan un entorno sin DOM; no acreditan interacción, accesibilidad ni responsividad.
- Catálogo con cinco servicios instrumentados en desarrollo y estado vacío de instrumentación en producción.
- Desbordamiento del catálogo: documento de 922 px en ventanas de 768 y 390 px.
- Cambio de entorno global de `dev` a `prod` con el formulario de ZIP todavía en `dev`.
- Pérdida del filtro al abrir un servicio y volver con Atrás.
- Cierre del modal con un borrador escrito mediante Escape, sin advertencia.

Estos resultados son una referencia histórica. Deben volver a comprobarse sobre la versión que se vaya a modificar, porque el repositorio y los datos pueden cambiar.

## Fase 1. Definir y aprobar el diseño objetivo

### Trabajo

- Definir navegación global y navegación contextual por servicio.
- Aplicar la separación solicitada: Servicios; Documentación Técnica (endpoints, módulos, flujos y glosario); Manuales y Guías (con sus plantillas); Gestión Documental (cargas, cobertura, historial y MCP). Mantener administración contextual y ayuda fuera de la navegación principal.
- Basar la propuesta en ASCEND_Apps_Front y los estándares ASCEND: Verdana, densidad compacta, tokens `--cp-*`, sidebar, i18n y permisos vigentes. No importar Angular al frontend React.
- Preparar bocetos de catálogo, ficha de servicio, endpoint y documentación.
- Definir variantes para escritorio, tablet y móvil.
- Especificar tipografía, colores, espaciado, densidad, controles y estados.
- Presentar explícitamente cualquier ajuste funcional para aprobación.

### Pruebas de la fase

- Recorrer en los prototipos: encontrar una API, evaluar consumidores, localizar conocimiento, entregar documentación y administrar un servicio.
- Revisar que cada flujo tiene entrada, orientación, resultado y recuperación ante errores.
- Revisar variantes de carga, vacío, error y permisos.
- Comprobar legibilidad, jerarquía y viabilidad de adaptación en 390, 768 y 1440 px.
- Realizar revisión guiada con el usuario; registrar qué hipótesis requieren validación posterior con usuarios finales.

### Entrega y aceptación

Propuesta visual y funcional aprobada. Cada problema detectado durante la revisión se corrige y se vuelve a probar en el prototipo antes del cierre. No modificar código en esta fase.

## Fase 2. Resolver inconsistencias de datos y estados

### Trabajo

- Diferenciar cero real, carga, fallo de consulta y dato desconocido en las métricas de tráfico.
- Unificar el significado del indicador de documentación en lista, cabecera y detalle.
- Aplicar el comportamiento aprobado para el entorno de entrega de ZIP y hacer visible el destino.
- Verificar el alcance temporal de consumidores y llamadas. Si requiere cambios de API o backend, presentarlos para autorización antes de implementarlos.
- Mostrar frescura de datos separada del estado de salud, sin modificar umbrales de negocio sin autorización.

### Pruebas de la fase

- Simular éxito con cero, éxito con tráfico, carga, error de red y error de servidor.
- Comprobar que un error no se almacena como cero ni produce conclusiones falsas sobre consumidores o endpoints retirados.
- Verificar documentación con resumen, con descripción sin resumen, con caso de uso y sin contenido.
- Reproducir el cambio de entorno global y verificar el destino del formulario conforme al comportamiento aprobado.
- Verificar parámetros, alcance y etiquetas de las ventanas 7/30/90 días según el contrato real.
- Ejecutar pruebas del cliente de API, métricas, estados y TypeScript.

### Entrega y aceptación

Estados coherentes, métricas con alcance explícito y pruebas de regresión de los defectos corregidos. Ningún cambio de contrato o interpretación de negocio implícito.

## Fase 3. Consolidar componentes compartidos y accesibilidad

### Trabajo

- Ajustar tipografía, densidad, espaciado y contrastes mediante tokens reutilizables.
- Unificar botones, campos, ayudas, validación y estados deshabilitados.
- Implementar estructura semántica y ordenación accesible en las tablas compartidas.
- Unificar modales, foco, comportamiento durante guardado y protección de edición pendiente según lo aprobado.
- Mantener errores que requieren acción junto a la tarea.
- Definir estados comunes de carga, vacío, error y falta de permisos.

### Pruebas de la fase

- Probar teclado, orden del foco, Enter/Espacio, Escape, contención y devolución del foco en modales.
- Comprobar nombres accesibles, etiquetas, ayudas, estado activo y relaciones de encabezados/celdas.
- Verificar contrastes en temas claro y oscuro y legibilidad con zoom al 200 %.
- Probar obligatoriedad, validación, envío repetido, error de guardado y conservación de datos escritos.
- Revisar componentes en tamaños pequeños y con textos largos, en español e inglés.
- Automatizar comportamientos relevantes de los componentes, sin pruebas que sólo reproduzcan su implementación interna.

### Entrega y aceptación

Componentes base coherentes y utilizables por los módulos siguientes, con pruebas de interacción y comprobaciones visuales aprobadas.

## Fase 4. Navegación, catálogo y ficha de servicio

### Trabajo

- Separar navegación global y migas de pan e identificar la sección activa.
- Conservar filtros, ordenación y pestañas relevantes al volver o compartir, según el diseño aprobado.
- Reorganizar filtros, acciones y columnas según el espacio disponible.
- Mantener accesibles los servicios registrados sin instrumentación.
- Resolver desbordamiento global y superposición de contenido.
- Revisar carga progresiva de métricas, estabilidad de ordenación y coste de consultas con catálogos grandes.
- Presentar por separado cualquier necesidad de agregación nueva en backend.

### Pruebas de la fase

- Catálogo → filtro → servicio → Atrás: verificar que se conserva el contexto.
- Copiar y abrir enlaces; comprobar pestaña, filtros y ordenación que se haya acordado persistir.
- Verificar Atrás/Adelante y cambio de entorno.
- Probar catálogos con cero, uno y muchos servicios; nombres largos y servicios sin instrumentación.
- Probar una ficha con muchos endpoints y fallas parciales de métricas, sin modificar contratos.
- Validar 390, 768 y 1440 px y comprobar que cualquier desplazamiento horizontal necesario queda contenido en el componente adecuado.
- Comparar capturas antes/después y ejecutar las pruebas relacionadas de rutas y componentes.

### Entrega y aceptación

Catálogo y ficha navegables, responsivos, con contexto conservado y sin controles inaccesibles por recorte.

## Fase 5. Endpoint y análisis de dependencias

### Trabajo

- Jerarquizar propósito, contrato, consumidores, frescura y limitaciones de los datos.
- Diferenciar dependencias observadas y declaradas.
- Agrupar advertencias repetidas sin ocultar información relevante.
- Adaptar paneles, filtros y controles del grafo a pantallas pequeñas.
- Mantener información técnica secundaria accesible sin competir con la tarea principal.

### Pruebas de la fase

- Endpoint con y sin documentación, contrato y consumidores.
- Endpoint inexistente y endpoint de otro entorno.
- Datos recientes, antiguos, incompletos y no disponibles.
- Dependencias declaradas sin observación y consumidores con tráfico.
- Endpoints retirados con tráfico: verificar que la alerta se conserva.
- Grafo vacío, denso y con cambios de profundidad/volumen.
- Navegación entre detalle y dependencias, teclado y tamaños de pantalla objetivo.
- Verificar el alcance temporal validado en la fase 2 y comparar capturas equivalentes.

### Entrega y aceptación

El usuario puede identificar consumidores, alcance e incertidumbre sin reconciliar mensajes contradictorios.

## Fase 6. Documentación, conocimiento y administración

### Entrega 6A. Documentación

- Diferenciar entrega de ZIP, seguimiento, cobertura documental, historial e integración MCP.
- Hacer explícitos servicio, entorno y modo de entrega.
- Mejorar progreso, errores y recuperación.

**Pruebas:** selección de servicio y destino, archivo ausente/inválido, carga en curso, procesamiento, éxito, fallo y pérdida de conectividad. Verificar modos disponibles sin alterar su semántica. Probar escrituras únicamente con datos y entorno de prueba adecuados.

### Entrega 6B. Documentación técnica, manuales y plantillas

- Separar endpoints, módulos y notas técnicas de manuales y guías; ubicar la administración de plantillas junto a los manuales.
- Facilitar búsqueda y localización por tipo de contenido conforme a las capacidades reales del API. Conservar acceso a tipos de notas desconocidos o sin atribución.
- Priorizar lectura y revisión, ordenando acciones por estado del documento.
- Reducir complejidad de formularios sin eliminar capacidades existentes.

**Pruebas:** búsqueda/filtros, resultados vacíos, listas extensas y paginación cuando corresponda; lectura de nota y revisión; guía en borrador, publicada y obsoleta; acciones permitidas y bloqueadas; validación de plantillas y errores de contenido. Las pruebas de publicación y cambios de estado requieren datos de prueba.

### Entrega 6C. Administración

- Unificar formularios y confirmaciones para datos del servicio, hosts, tokens y escritores.
- Mantener los permisos existentes y mostrar claramente su alcance.
- Evitar pérdida accidental de edición conforme al comportamiento aprobado.

**Pruebas:** matriz de permisos, campos válidos/inválidos, guardado y fallo de guardado, cancelación, doble envío y confirmaciones. Rotar/revocar tokens, editar permisos y eliminar hosts sólo sobre recursos de prueba. No incluir secretos en capturas, registros ni reportes.

### Cierre de la fase

Cada entrega 6A, 6B y 6C aplica el ciclo obligatorio de corrección y regresión por separado. La fase se cierra cuando las tres entregas y sus recorridos integrados pasan las comprobaciones.

## Fase 7. Validación integrada y cierre

### Trabajo y pruebas

- Ejecutar recorridos completos entre módulos con la versión final.
- Ejecutar TypeScript, la suite existente y las nuevas pruebas de comportamiento y regresión.
- Validar navegación, formularios, carga, errores, permisos, accesibilidad y responsividad.
- Revisar temas claro/oscuro, idiomas español/inglés y contenido extenso.
- Comparar capturas antes/después con datos, estados, dimensiones y condiciones equivalentes.
- Confirmar que no se modificaron contratos, reglas o permisos fuera de lo aprobado.
- Documentar decisiones, evidencia, dependencias y limitaciones reales.

### Entrega y aceptación

Rediseño validado con evidencia. Toda falla encontrada en esta revisión debe tener corrección, prueba de regresión y nueva ejecución satisfactoria antes del cierre.

## Estrategia de herramientas

- Mantener Vitest para lógica y regresiones que pueda comprobar de forma adecuada.
- Incorporar pruebas de DOM/interacción cuando el comportamiento lo requiera. Elegir herramientas según compatibilidad y necesidad, evitando dependencias redundantes.
- Usar navegador para recorridos reales, teclado, responsividad y comparación visual.
- Evaluar automatización de extremo a extremo para los recorridos críticos y defectos que crucen varios módulos.
- No considerar que la suite sin DOM sustituye pruebas de interacción o accesibilidad.
- Ejecutar como mínimo `npm run typecheck` y `npm test` en las fases de código; comprobar también `npm run build` en los cierres de entregas integradas.
- Comprobar disponibilidad y configuración de controles adicionales antes de declararlos obligatorios o reportarlos como ejecutados.

## Registro de fallas y evidencia

Usar este formato para cada defecto descubierto durante la implementación:

| Campo | Contenido requerido |
|---|---|
| ID y fase | Identificador único y fase/entrega afectada |
| Escenario | Tarea, pasos, entorno y datos de prueba |
| Esperado / obtenido | Diferencia observable |
| Severidad | Impacto y alcance |
| Causa | Explicación de la causa identificada |
| Regresión | Prueba nueva o ampliada que cubre la falla |
| Evidencia previa | Resultado fallido, captura o registro pertinente |
| Corrección | Cambio realizado y decisión relevante |
| Reejecución | Prueba específica y suite relacionada, con resultados |
| Estado | Abierta, en corrección, pendiente de validación o cerrada |

## Estimación preliminar

| Fase | Esfuerzo orientativo |
|---|---:|
| 1. Propuesta y especificación | 2–3 días |
| 2. Coherencia de datos y estados | 2–4 días |
| 3. Componentes compartidos | 3–5 días |
| 4. Navegación, catálogo y servicio | 4–6 días |
| 5. Endpoint y dependencias | 3–5 días |
| 6. Documentación, conocimiento y administración | 6–9 días |
| 7. Validación integrada | 2–3 días |

**Total preliminar: 22–35 días de trabajo**, incluyendo pruebas por fase. No es un calendario comprometido. Se ajustará tras aprobar los bocetos, verificar las herramientas de pruebas y resolver dependencias de backend. El tiempo necesario para corregir fallas prevalece sobre avanzar con defectos abiertos.

## Próximo paso

Consultar los resultados actuales y el pendiente de autenticación en [docs/ux/fase-7/VALIDACION.md](docs/ux/fase-7/VALIDACION.md). La propuesta de corrección está en [PROPUESTA_RELOJ_KEYCLOAK.md](docs/ux/fase-7/PROPUESTA_RELOJ_KEYCLOAK.md).

## Avance de la Fase 1

**Estado: realizada.**

Propuesta y prototipo: [docs/ux/fase-1/PROPUESTA.md](docs/ux/fase-1/PROPUESTA.md). Se incorporó la referencia ASCEND_Apps_Front y la separación técnica/manuales indicada por el usuario. El resultado de pruebas y las regresiones de esa entrega se documentan en [VALIDACION.md](docs/ux/fase-1/VALIDACION.md). Posteriormente, el usuario solicitó implementar la propuesta.

## Implementación del Producto

**Estado: realizada.** Validación controlada del frontend aprobada; aceptación autenticada pendiente.

Se implementaron los módulos de navegación, catálogos, detalle técnico, manuales, plantillas, entrega documental y formularios compartidos. Los cambios, decisiones, fallas corregidas, pruebas y capturas comparables se documentan en [la validación de implementación](docs/ux/implementacion/VALIDACION.md).

El 3 de diciembre se ejecutaron pruebas autenticadas y escrituras reales autorizadas sobre recursos nuevos de `helpdesk`; se eliminaron al finalizar y se comprobó la conservación de los datos anteriores. La evidencia distingue estos recorridos de las pruebas con API simulada. El fallo temporal del reingreso se corrigió con autorización y se comprobó. Sigue pendiente la configuración externa del retorno de logout; no se declara cerrada la fase 7.
