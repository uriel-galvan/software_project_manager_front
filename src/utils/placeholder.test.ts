import { describe, expect, it } from 'vitest';
import { cleanPlaceholder, isPlaceholderText } from './placeholder';

describe('textos provisionales del catálogo', () => {
  it('reconoce los TODO que el hub deja como dato', () => {
    expect(isPlaceholderText('TODO: confirmar el equipo dueño del servicio')).toBe(true);
    expect(isPlaceholderText('  todo - revisar')).toBe(true);
    expect(isPlaceholderText('por confirmar')).toBe(true);
  });

  it('no confunde datos reales con provisionales', () => {
    expect(isPlaceholderText('equipo-plataforma')).toBe(false);
    expect(isPlaceholderText('Todos los equipos')).toBe(false);
    expect(isPlaceholderText('')).toBe(false);
  });

  it('cleanPlaceholder devuelve cadena vacía para lo provisional y conserva lo real', () => {
    expect(cleanPlaceholder('TODO: confirmar el equipo dueño del servicio')).toBe('');
    expect(cleanPlaceholder('equipo-plataforma')).toBe('equipo-plataforma');
    expect(cleanPlaceholder(undefined)).toBe('');
  });
});
