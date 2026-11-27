/**
 * Códigos de permiso que el hub devuelve en `GET /auth/me/`
 * (`apis/access/capabilities.py`). Son el contrato con el backend: aquí viven una
 * sola vez para que ninguna pantalla los escriba suelto.
 */
export const PERMISSION = {
  HUB_ADMIN: 'HUB.ADMIN',
  SERVICE_READ: 'SERVICE.READ',
  SERVICE_MANAGE: 'SERVICE.MANAGE',
  /** Entregar documentación (zip o MCP): colaborador con `write` o más en el repo. */
  SERVICE_DOCUMENT: 'SERVICE.DOCUMENT',
} as const;
