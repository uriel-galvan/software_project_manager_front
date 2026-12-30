/** Trazos de las flechas a partir de los puntos que calculó la distribución: una línea con las esquinas redondeadas. */
import type { Point } from './layoutTypes';

const CORNER = 10;

function toward(from: Point, to: Point, distance: number): Point {
  const length = Math.hypot(to.x - from.x, to.y - from.y) || 1;
  const ratio = Math.min(distance, length / 2) / length;
  return { x: from.x + (to.x - from.x) * ratio, y: from.y + (to.y - from.y) * ratio };
}

/** Atributo `d` de un `<path>` que recorre los puntos, curvando cada quiebre. */
export function roundedPath(points: readonly Point[], corner = CORNER): string {
  if (points.length < 2) return '';
  const [first, ...rest] = points;
  let path = `M ${first?.x} ${first?.y}`;
  rest.forEach((point, index) => {
    const next = rest[index + 1];
    const previous = points[index];
    if (!next || !previous) {
      path += ` L ${point.x} ${point.y}`;
      return;
    }
    const entry = toward(point, previous, corner);
    const exit = toward(point, next, corner);
    path += ` L ${entry.x} ${entry.y} Q ${point.x} ${point.y} ${exit.x} ${exit.y}`;
  });
  return path;
}

/** El punto a la mitad del recorrido (donde va la etiqueta de la flecha). */
export function midpoint(points: readonly Point[]): Point {
  const lengths = points.slice(1).map((point, index) => {
    const previous = points[index] as Point;
    return Math.hypot(point.x - previous.x, point.y - previous.y);
  });
  let remaining = lengths.reduce((sum, length) => sum + length, 0) / 2;
  for (const [index, length] of lengths.entries()) {
    const from = points[index] as Point;
    const to = points[index + 1] as Point;
    if (remaining <= length || index === lengths.length - 1) {
      const ratio = length === 0 ? 0 : Math.min(remaining / length, 1);
      return { x: from.x + (to.x - from.x) * ratio, y: from.y + (to.y - from.y) * ratio };
    }
    remaining -= length;
  }
  return points[0] ?? { x: 0, y: 0 };
}
