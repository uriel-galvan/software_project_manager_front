/** Personas del hub y su acceso (`/services/apis/access/users/`, docs/09-acceso.md). */

export type PersonStatus = 'pending' | 'approved' | 'revoked';

/** Lo que una persona puede hacer en un servicio; cada nivel incluye al anterior. */
export type PersonLevel = 'read' | 'write' | 'manage';

export interface HubPerson {
  kcu_index: number;
  email: string;
  name: string;
  status: PersonStatus;
  is_admin: boolean;
  /** Administradora por `HUB_ADMINS` (entorno): no se puede quitar desde el panel. */
  is_env_admin: boolean;
  has_token: boolean;
  kcu_token_created_at: string | null;
  kcu_decided_by: string;
  kcu_decided_at: string | null;
  kcu_last_login_at: string | null;
  kcu_created_at: string;
  /** Slug del servicio → nivel. Sin entrada = sin acceso a ese servicio. */
  levels: Record<string, PersonLevel>;
}

export interface PersonUpdateInput {
  is_admin?: boolean;
  /** Reemplaza el acceso por servicio: lo que no venga, se quita. */
  levels?: Record<string, PersonLevel>;
}

/** `POST /auth/me/token/`: el token personal viaja una sola vez, aquí. */
export interface PersonalToken {
  token: string;
}
