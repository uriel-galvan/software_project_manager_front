import { describe, expect, it } from 'vitest';
import { STEP_INDENT, STEP_ROW, stepPosition } from './FlowDiagram';

describe('stepPosition', () => {
  it('una fila por paso, en orden, con sangría por profundidad', () => {
    expect(stepPosition({ index: 0, depth: 0 })).toEqual({ x: 0, y: 0 });
    expect(stepPosition({ index: 3, depth: 2 })).toEqual({ x: 2 * STEP_INDENT, y: 3 * STEP_ROW });
  });

  it('dos pasos nunca se pisan', () => {
    const positions = [0, 1, 2, 3].map((index) => stepPosition({ index, depth: index % 2 }));
    expect(new Set(positions.map((p) => p.y)).size).toBe(4);
  });
});
