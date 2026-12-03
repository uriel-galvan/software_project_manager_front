/** Lógica pura del acceso por servicio de una persona: sin React, se prueba con vitest. */
import type { PersonLevel } from '@/types/access';

/** Lo que muestra el selector: «sin acceso» o uno de los tres niveles. */
export type LevelChoice = 'none' | PersonLevel;
export type LevelChoices = Record<string, LevelChoice>;

export const LEVEL_CHOICES: readonly LevelChoice[] = ['none', 'read', 'write', 'manage'];

/** Los niveles con los que arranca el formulario: los de la persona. */
export function toChoices(levels: Record<string, PersonLevel> | undefined): LevelChoices {
  return { ...(levels ?? {}) };
}

/** Lo que se manda al hub: solo los servicios con acceso, ordenados por slug. */
export function toLevels(choices: LevelChoices): Record<string, PersonLevel> {
  const levels: Record<string, PersonLevel> = {};
  for (const slug of Object.keys(choices).sort()) {
    const choice = choices[slug];
    if (choice !== 'none') levels[slug] = choice;
  }
  return levels;
}

export function sameLevels(a: LevelChoices, b: LevelChoices): boolean {
  return JSON.stringify(toLevels(a)) === JSON.stringify(toLevels(b));
}

export function isLevelChoice(value: string): value is LevelChoice {
  return (LEVEL_CHOICES as readonly string[]).includes(value);
}
