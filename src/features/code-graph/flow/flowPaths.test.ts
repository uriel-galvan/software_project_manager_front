import { describe, expect, it } from 'vitest';
import { midpoint, roundedPath } from './flowPaths';

describe('trazo de las flechas', () => {
  it('una recta de dos puntos es una línea', () => {
    expect(roundedPath([{ x: 0, y: 0 }, { x: 10, y: 0 }])).toBe('M 0 0 L 10 0');
  });

  it('curva cada quiebre con una Q y termina en el último punto', () => {
    const path = roundedPath([{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 100 }]);
    expect(path).toContain(' Q 100 0 ');
    expect(path.endsWith('L 100 100')).toBe(true);
  });

  it('menos de dos puntos no dibujan nada', () => {
    expect(roundedPath([{ x: 1, y: 1 }])).toBe('');
  });

  it('el punto medio cae a la mitad del recorrido, no de los puntos', () => {
    expect(midpoint([{ x: 0, y: 0 }, { x: 10, y: 0 }])).toEqual({ x: 5, y: 0 });
    // Recorrido de 10 + 30 = 40: la mitad (20) está a 10 del quiebre, ya en el tramo vertical.
    expect(midpoint([{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 30 }])).toEqual({ x: 10, y: 10 });
  });
});
