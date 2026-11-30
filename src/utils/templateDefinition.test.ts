import { describe, expect, it } from 'vitest';
import { parseTemplateJson, templateSectionDetails } from './templateDefinition';

describe('definición de plantilla', () => {
  it('distingue errores de sintaxis de un valor JSON que no es un objeto', () => {
    expect(parseTemplateJson('{ "secciones": [ }')).toEqual({ error: 'INVALID_JSON' });
    for (const input of ['[]', 'null', '"texto"', '5']) {
      expect(parseTemplateJson(input)).toEqual({ error: 'EXPECTED_OBJECT' });
    }
  });

  it('deja al hub validar y devolver las rutas del esquema', () => {
    const mismatched = { secciones: [{ id: 'X Mal', bloques_permitidos: ['video'] }] };
    expect(parseTemplateJson(JSON.stringify(mismatched))).toEqual({ definition: mismatched });
  });

  it('lee el título, los bloques y las instrucciones de la definición seleccionada', () => {
    expect(templateSectionDetails({ secciones: [
      { id: 'pasos', titulo: 'Pasos', bloques_permitidos: ['pasos', 'imagen'], instrucciones: 'Un paso por pantalla' },
      { id: 'objetivo', titulo: 'Objetivo', bloques_permitidos: ['texto'] },
    ] })).toEqual([
      { id: 'pasos', title: 'Pasos', blocks: ['pasos', 'imagen'], instructions: 'Un paso por pantalla' },
      { id: 'objetivo', title: 'Objetivo', blocks: ['texto'], instructions: '' },
    ]);
  });
});
