/**
 * Sistemas: un backend y su frontend (u otros servicios) agrupados para ver sus guías en un solo lugar.
 * Reflejan `apis/catalog/system_serializers.py`; un servicio pertenece a lo sumo a un sistema.
 */

export type SystemRole = 'backend' | 'frontend' | 'other';

/** `/systems/` y `/systems/{slug}/`: solo los miembros que la persona puede leer. */
export interface SystemMember {
  service: string;
  name: string;
  role: SystemRole;
  can_manage: boolean;
}

export interface SystemSummary {
  slug: string;
  name: string;
  description: string;
  members: SystemMember[];
  /** Miembros que existen pero la persona no puede leer; solo el número, nunca cuáles. */
  hidden_members: number;
  /** Guías no obsoletas de los miembros visibles; `null` si el hub no lo calculó. */
  guides: number | null;
  updated_at: string;
}

/** Lo que trae la ficha del servicio (`ServiceDetail.system`): sus compañeros, sin él mismo. */
export interface ServiceSystemRef {
  slug: string;
  name: string;
  role: SystemRole;
  members: Array<Pick<SystemMember, 'service' | 'name' | 'role'>>;
}

export interface SystemMemberInput {
  service: string;
  role: SystemRole;
}

export interface SystemInput {
  name: string;
  description?: string;
  members: SystemMemberInput[];
}

export interface SystemCreateInput extends SystemInput {
  slug: string;
}
