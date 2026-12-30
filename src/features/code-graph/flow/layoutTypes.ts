/** Lo que una distribución automática devuelve: dónde va cada nodo y por dónde pasa cada flecha. */
export interface Point {
  x: number;
  y: number;
}

export interface LayoutInput {
  nodes: ReadonlyArray<{ id: string; width: number; height: number }>;
  edges: ReadonlyArray<{ id: string; source: string; target: string }>;
}

export interface LayoutResult {
  /** Esquina superior izquierda de cada nodo. */
  positions: Record<string, Point>;
  /** Puntos por los que pasa cada flecha (inicio, quiebres y fin); ausente = que la dibuje el trazo por omisión. */
  routes: Record<string, Point[]>;
  width: number;
  height: number;
}

