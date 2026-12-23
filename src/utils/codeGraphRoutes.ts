/** Trazos SVG de las flechas del diagrama de dependencias (atributo `d` de un `<path>`). */

export interface Point {
  x: number;
  y: number;
}

/** Un carril de paso: la flecha cruza la columna en línea recta, de `span[0]` a `span[1]`, a la altura `y`. */
export interface Lane {
  span: readonly [number, number];
  y: number;
}

/** Curva con salida y llegada horizontales: así se lee siempre de izquierda a derecha. */
function curve(from: Point, to: Point): string {
  const bend = Math.max(24, (to.x - from.x) / 2);
  return ` C${from.x + bend},${from.y} ${to.x - bend},${to.y} ${to.x},${to.y}`;
}

/** De un módulo a otro de una columna más a la derecha, pasando por los carriles de las columnas intermedias. */
export function routePath(start: Point, lanes: readonly Lane[], end: Point): string {
  let path = `M${start.x},${start.y}`;
  let current = start;
  for (const lane of lanes) {
    path += curve(current, { x: lane.span[0], y: lane.y });
    path += ` L${lane.span[1]},${lane.y}`;
    current = { x: lane.span[1], y: lane.y };
  }
  return path + curve(current, end);
}

/** Dentro de un ciclo: hacia abajo por la derecha, hacia arriba por la izquierda, para no encimar ida y vuelta. */
export function arcPath(x: number, width: number, sourceY: number, targetY: number): string {
  const isDown = targetY > sourceY;
  const side = isDown ? x + width : x;
  const bulge = (isDown ? 1 : -1) * (22 + Math.abs(targetY - sourceY) * 0.15);
  return `M${side},${sourceY} C${side + bulge},${sourceY} ${side + bulge},${targetY} ${side},${targetY}`;
}
