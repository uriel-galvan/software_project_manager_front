# Fase 7 — Validación Integrada

Fecha: 3 de diciembre de 2026.

## Estado

Se validó el frontend con el backend real y una sesión corporativa aprobada de Keycloak. Se probaron escrituras reales en `helpdesk`, autorizadas por el usuario. La tolerancia temporal del JWT fue corregida con autorización explícita y el reingreso volvió a funcionar. **Por indicación del usuario, queda pendiente configurar la URI de retorno de cierre en Keycloak.** No se declara cerrada la fase completa.

## Resultados

| Comprobación | Resultado | Evidencia |
|---|---|---|
| Pruebas unitarias | 72 aprobadas, 13 archivos | `npm test`, ejecutado nuevamente el 3 de diciembre |
| TypeScript y producción | Correctos | `npm run typecheck` y `npm run build` |
| Regresión general del frontend | 53 aprobadas | [resultados](../implementacion/resultados.json) |
| Matriz UI de accesos con API controlada | 14 aprobadas | [matriz-accesos.json](matriz-accesos.json) |
| Lectura autenticada y pantallas con datos reales | 38 aprobadas, incluidas 24 combinaciones pantalla/resolución | [integracion-real.json](integracion-real.json) |
| Acceso anónimo real y límites del callback | 10 aprobadas | [limites-autenticacion.json](limites-autenticacion.json) |
| Escrituras reales y limpieza | 10 aprobadas | [escrituras-reales.json](escrituras-reales.json) |
| Keycloak y login del backend | 62 pruebas aprobadas y 7 regresiones aisladas aprobadas; base de prueba eliminada | [backend-pruebas.txt](backend-pruebas.txt) y [corrección temporal autorizada](PROPUESTA_RELOJ_KEYCLOAK.md) |
| Cierre/reingreso real | Reingreso corregido; logout invalida la sesión del hub pero el proveedor rechaza el retorno | [logout-real.json](logout-real.json) y [proveedor-logout.json](proveedor-logout.json) |

Los escenarios reales y los simulados se distinguen deliberadamente. Los perfiles pendiente, revocado, lectura, escritura y administración se verificaron en la interfaz con respuestas controladas. Los recorridos reales autenticados se ejecutaron con la cuenta administradora autorizada; no se crearon ni modificaron personas ni permisos existentes.

La compilación mantiene la advertencia de Vite sobre un chunk principal mayor de 500 kB. No impide la compilación y no se ocultó.

### Pendiente Externo Acordado

En el realm `serviacero`, cliente `ASCEND_ApiDocs`, añadir y guardar en **Valid post logout redirect URIs**:

```text
http://10.44.1.196:5174/
```

El valor comunicado por el usuario, `http://localhost:8001/services/apis/auth/keycloak/callback/`, corresponde al callback de inicio de sesión. Se explicó la diferencia y el usuario decidió dejar este ajuste pendiente por ahora. Las pruebas directas sin sesión ni caché devolvieron HTTP 400 para el retorno del frontend: [uri-logout.json](uri-logout.json). Una vez registrado, repetir `ux-real-logout-check.mjs` con una sesión de validación nueva.

## Integración Real Comprobada

- Inicio de sesión corporativo a través de Keycloak/Microsoft; `/auth/me/` devolvió sesión aprobada y `HUB.ADMIN`.
- Consulta de ocho servicios y 131 endpoints de `helpdesk`, además de consumidores, grafo, salud, notas, manuales, plantillas, cobertura, historial, escritores y accesos.
- Servicios, servicio, módulos, manuales, plantillas, gestión, accesos y endpoint en 390, 768 y 1440 px, en una ventana con scrollbars reales.
- Las APIs protegidas rechazaron peticiones anónimas. Un callback con estado inválido no creó una sesión. El login configurado utiliza PKCE S256.
- La ejecución final de lectura no registró excepciones JavaScript ni respuestas HTTP 5xx en las pantallas comprobadas.

## Escrituras y Limpieza Autorizadas

El usuario autorizó usar `helpdesk` y su cuenta administradora, con la condición de eliminar lo creado y conservar lo existente. Cada ejecución empleó un prefijo exclusivo `uxv-1203-…`.

Se probaron:

1. Creación de una plantilla de servicio desde el formulario real y adición de una segunda versión.
2. Preparación de un borrador válido mediante el servicio de revisiones del backend, ligado a esa plantilla. No se modificó ninguna guía anterior.
3. Lectura de la revisión, publicación mediante la interfaz con sus cuatro verificaciones y transición de la guía temporal por pendiente, reconfirmada y obsoleta.
4. Entrega de un ZIP real en modo **merge**, con una sola nota de glosario y sin OpenAPI, inventario de modelos ni AST. El worker lo procesó hasta `done`: una nota creada y cero notas actualizadas.
5. Emisión, rotación y revocación de un token de servicio nuevo, limitado a un entorno temporal con el mismo prefijo. Se reutilizó el cliente real del frontend y su CSRF. No se rotó el token personal de la persona ni un token preexistente de dev/staging/prod.
6. Eliminación de los recursos propios, con filtros por prefijo y servicio. Antes de borrar se comprobó que la carga hubiese terminado. La limpieza se ejecutó también en las corridas que detectaron errores del script de pruebas.

El inventario y las huellas SHA-256 de antes/después están en [recursos-temporales.json](recursos-temporales.json). En la ejecución final se eliminaron una guía y sus registros dependientes, una plantilla con sus versiones, una nota, una carga y dos registros de token. **Quedaron cero recursos temporales y las huellas de los registros preexistentes coincidieron.** Las secuencias de identificadores avanzan normalmente al ejecutar inserciones; no se reiniciaron secuencias, logs ni colas compartidas.

También se comprobó la eliminación de la base dedicada de pytest y se retiraron las dependencias de pruebas instaladas temporalmente bajo `/tmp` del contenedor. No se cambiaron los archivos de dependencias del producto.

La ventana aislada de Edge se cerró. La revisión automática rechazó por política la eliminación de su carpeta temporal `C:\Users\uriel.hernandez\AppData\Local\Temp\api-hub-ux-auth-20261203`, incluso tras comprobar la ruta y el cierre del navegador; no indicó un motivo más específico. Esa carpeta permanece fuera del repositorio y debe eliminarse manualmente si se desea retirar también el perfil del navegador. Esto no afecta a la limpieza, ya comprobada, de los recursos de `helpdesk`.

Las ejecuciones anteriores también tienen su comprobación de limpieza en `recursos-temporales-primera-ejecucion.json` y `recursos-temporales-segunda-ejecucion.json`. No se guardaron tokens, cookies, contraseñas ni estado de sesión dentro del repositorio.

## Fallas y Regresiones

| Hallazgo | Causa y corrección | Reejecución |
|---|---|---|
| Gestión desbordaba en móvil con una cuenta real | El contenido de la sesión imponía un ancho mínimo al grid. Se definió una columna que puede encoger y una franja de sesión que permite envolver el texto y el botón. | Matriz real: gestión 390 px pasó; nueva regresión con cuenta larga a 375 px pasó. [Primera ejecución real](integracion-real-primera-ejecucion.json), [captura previa](capturas/fallo-gestion-real-390.png), [captura corregida](capturas/real-gestion-390.png). |
| Los estados pendiente/revocado no tenían encabezado semántico | Se añadió nivel de encabezado opcional a `EmptyState` y se utilizó `h1` en la pantalla de acceso pendiente/revocado. | Ambos perfiles pasaron en cinco rutas cada uno. [Primera matriz](matriz-accesos-primera-ejecucion.json), [matriz final](matriz-accesos.json). |
| El test cerraba un desplegable que ya estaba abierto | Error del script: repetir la misma ruta conserva el estado del desplegable. Se comprueba su estado antes de abrirlo. No se cambió el producto. | Publicación, pendiente, reconfirmación y obsolescencia reales aprobadas. |
| El script de token buscaba la cookie genérica de Django | El hub utiliza `hub_csrftoken`. Se sustituyó el código duplicado del script por el cliente real del frontend. No se cambió la política CSRF. | Emisión, rotación y revocación del token temporal aprobadas. |
| CDP perdía el body del logout al navegar inmediatamente | Limitación del script al leer la respuesta después de la navegación. Se pasó a observar directamente la solicitud de cierre al proveedor. | Esta corrección permitió continuar hasta detectar el fallo real de reingreso; no se declara aprobada la prueba completa. |
| Reingreso falla con `ImmatureSignatureError` | Se reprodujo con `iat` dos segundos por delante. El usuario autorizó una tolerancia de cinco segundos, incluida expiración; se aplicó `leeway=5` y pruebas de límites. | 62 pruebas existentes/nuevas y 7 regresiones aisladas aprobadas; el reingreso real funcionó tras la corrección. |
| Keycloak rechaza el retorno de logout | El proveedor devuelve «Invalid redirect uri» para `http://10.44.1.196:5174/` en el cliente `ASCEND_ApiDocs`, realm `serviacero`. Se reprodujo también con una URL pública sin `id_token_hint`. | Pendiente de registrar la dirección exacta en «Valid post logout redirect URIs» y repetir el ciclo. No se ocultó el error ni se inventó un retorno exitoso. |

Hubo además un error transitorio `socket hang up` del proxy en una consulta de preparación. Se verificó nuevamente la respuesta del backend y se repitió la suite real. La ejecución final no tuvo respuestas 5xx.

## Reproducir

```powershell
npm test
npm run typecheck
npm run build
node scripts/ux-browser-check.mjs
node scripts/ux-access-check.mjs
node scripts/ux-auth-boundaries-check.mjs
# Abre una ventana aislada; la persona introduce sus credenciales directamente:
node scripts/ux-auth-session.mjs
# Una vez autenticada:
node scripts/ux-integration-check.mjs
# Sólo con autorización y el mismo entorno local de esta validación:
node scripts/ux-real-write-check.mjs
# Ejecutar al final; cierra la sesión de validación:
node scripts/ux-real-logout-check.mjs
```

Los scripts usan Playwright instalado fuera del proyecto. El origen, módulo y puerto CDP se pueden indicar con `APP_URL`, `PLAYWRIGHT_MODULE` y `UX_CDP_URL` donde corresponde. La preparación/limpieza real requiere el contenedor local `software_manager-web-1` y comprueba estrictamente prefijo y servicio.

## Límites

No se declara certificación WCAG ni estudio con usuarios representativos. Falta prueba con un lector de pantalla y recorridos reales con cuentas de otros niveles; sus estados de interfaz están cubiertos con fixtures. La fase no se considera completamente cerrada mientras siga pendiente el retorno de logout del proveedor.
