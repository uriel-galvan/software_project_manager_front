# Corrección Propuesta: Tolerancia Temporal de Keycloak

Estado: **autorizada y aplicada** por solicitud explícita del usuario el 3 de diciembre de 2026. Se añadió `leeway=5` en `../software_manager/apis/access/keycloak.py` y ocho casos temporales al archivo de pruebas existente.

Validación: 62 pruebas de `test_keycloak.py` y `test_login_keycloak.py` aprobadas, ejecutadas con una base de datos de prueba separada y eliminada al terminar. Las siete regresiones aisladas también pasaron; antes del cambio una reproducía el rechazo de `iat` futuro. El nuevo ingreso real volvió a funcionar. La validación completa de logout encontró otro pendiente independiente: el proveedor rechaza la URI de retorno de cierre, documentada en [proveedor-logout.json](proveedor-logout.json).

El 3 de diciembre de 2026 el primer inicio de sesión funcionó. Tras cerrar la sesión de validación, un nuevo ingreso terminó en `login_error=keycloak`. El registro del backend indica:

```text
El id_token no es válido: ImmatureSignatureError.
```

La validación actual de PyJWT exige tolerancia temporal cero. Una consulta a la fecha HTTP del proveedor observó una diferencia aproximada de +0,198 segundos respecto al punto medio de la petición al backend. La cabecera Date sólo tiene resolución de segundos: esta muestra es compatible con un pequeño desfase, pero no mide exactamente el `iat` del token rechazado. No se capturaron ni almacenaron JWT reales para diagnosticarlo.

Propuesta concreta en `../software_manager/apis/access/keycloak.py`: añadir `leeway=5` a la llamada `jwt.decode` en `verify_id_token`. PyJWT permitirá un margen máximo de cinco segundos para los controles temporales, incluyendo emisión, inicio de vigencia y expiración. Las comprobaciones de firma RS256, emisor, audiencia y nonce siguen activas. Esto cambia la aceptación temporal y requiere autorización del usuario.

```diff
 claims = jwt.decode(
     raw, key, algorithms=['RS256'], audience=cfg['client_id'], issuer=cfg['issuer'],
+    leeway=5,
     options={'require': ['exp', 'iat', 'iss', 'aud', 'sub']})
```

Alternativa: conservar tolerancia cero y sincronizar los relojes de los sistemas que emiten y verifican el token. Esto puede requerir intervención en infraestructura fuera del frontend.

Reproducción preparada: `scripts/ux-keycloak-clock-check.py`, con RSA y claims ficticios, sin red ni base de datos. Comprueba un token emitido dos segundos por delante y rechaza desfases de diez segundos, expiración fuera del margen, firma, nonce, audiencia y emisor incorrectos. Después de una corrección autorizada deben repetirse estas pruebas y el ciclo real de ingreso/cierre/reingreso.
