/** Llamadas del código de un frontend a sus backends (`apis/graph/services/front_view.py` del hub). */

export type FrontMatchMode = 'shape' | 'regex' | 'prefix' | 'any_method';

export interface FrontCallTarget {
  service: string;
  method: string;
  shape: string;
  /** Ficha del catálogo en el entorno pedido; `null` si no hay (p. ej. solo está en el código del backend). */
  endpoint_id: number | null;
  /** Falso: casó con el código vigente del backend y el catálogo aún no tiene ese endpoint. */
  in_catalog: boolean;
  /** Módulo del código del backend (app de Django) donde vive la vista; vacío si no se sabe. */
  backend_unit: string;
  match_mode: FrontMatchMode;
}

export interface FrontCall {
  id: number;
  unit: string;
  file: string;
  line: number;
  occurrences: number;
  /** `?` cuando el método se decide al ejecutar. */
  method: string;
  client: 'httpclient' | 'fetch' | 'axios' | 'wrapper';
  /** Ruta reconstruida con `{}` en lo variable; vacía si no se pudo reconstruir. */
  url: string;
  host: string;
  expression: string;
  target: FrontCallTarget | null;
  retired_at: string | null;
}

export interface FrontUnitSummary {
  unit: string;
  label: string;
  calls: number;
  matched: number;
  unresolved: number;
  backends: Record<string, number>;
}

export interface FrontMatrixCell {
  front_unit: string;
  backend: string;
  backend_unit: string;
  calls: number;
  endpoints: number;
}

export interface FrontRoute {
  path: string;
  file: string;
  line: number;
  unit: string;
  target: string;
  target_unit: string;
  lazy: boolean;
  redirect: string;
}

export interface FrontCallsDocument {
  service: string;
  environment: string;
  available: boolean;
  framework: 'angular' | 'react' | '';
  roots: string[];
  commit: string;
  received_at: string | null;
  summary: { calls: number; matched: number; unresolved: number; not_in_catalog: number; retired: number };
  units: FrontUnitSummary[];
  matrix: FrontMatrixCell[];
  calls: FrontCall[];
  routes: FrontRoute[];
}

/** Dónde, en el código del frontend, está la llamada (análisis estático). */
export interface FrontCallSite {
  unit: string;
  file: string;
  line: number;
  /** Cómo escribió la URL el código; vacía si no se guardó. */
  expression: string;
  /** La sentencia de la llamada (enmascarada); vacía hasta el siguiente análisis del frontend. */
  text?: string;
}

export interface FrontConsumer {
  service: string;
  calls: number;
  units: string[];
  /** Hasta 10 sitios de llamada; falta en un hub anterior. */
  sites?: FrontCallSite[];
}

export interface FrontConsumedEndpoint {
  method: string;
  shape: string;
  endpoint_id: number | null;
  in_catalog: boolean;
  backend_unit: string;
  fronts: FrontConsumer[];
}

export interface FrontConsumersDocument {
  service: string;
  environment: string;
  endpoints: FrontConsumedEndpoint[];
  /** Frontends que lo llaman y la persona no puede ver: solo se cuentan. */
  hidden_fronts: number;
}
