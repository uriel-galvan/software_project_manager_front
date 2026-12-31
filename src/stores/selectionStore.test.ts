import { beforeEach, describe, expect, it } from 'vitest';
import {
  DEFAULT_MODULE_SELECTION,
  DEFAULT_SERVICE_SELECTION,
  moduleScope,
  serviceScope,
  useSelectionStore,
} from './selectionStore';

describe('selectionStore', () => {
  beforeEach(() => useSelectionStore.getState().reset());

  it('sin selección previa devuelve los valores por defecto', () => {
    const state = useSelectionStore.getState();
    expect(state.services[serviceScope('dev', 'a')] ?? DEFAULT_SERVICE_SELECTION).toBe(DEFAULT_SERVICE_SELECTION);
    expect(state.modules[moduleScope('dev', 'a', 'm')] ?? DEFAULT_MODULE_SELECTION).toBe(DEFAULT_MODULE_SELECTION);
  });

  it('guarda por servicio y entorno sin mezclar alcances', () => {
    const { patchService } = useSelectionStore.getState();
    patchService(serviceScope('dev', 'a'), { selectedModel: 'app.Uno', openModuleKey: 'm1' });
    patchService(serviceScope('prod', 'a'), { selectedModel: 'app.Dos' });
    const { services } = useSelectionStore.getState();
    expect(services['dev/a']).toMatchObject({ selectedModel: 'app.Uno', openModuleKey: 'm1' });
    expect(services['prod/a'].openModuleKey).toBeNull();
  });

  it('un parche conserva lo demás del alcance', () => {
    const { patchService, patchModule } = useSelectionStore.getState();
    patchService('dev/a', { openModuleKey: 'm1' });
    patchService('dev/a', { selectedModel: 'app.Uno' });
    expect(useSelectionStore.getState().services['dev/a']).toMatchObject({ openModuleKey: 'm1', selectedModel: 'app.Uno' });
    patchModule('dev/a/m1', { tab: 'diagram' });
    patchModule('dev/a/m1', { selectedModel: 'app.Uno' });
    expect(useSelectionStore.getState().modules['dev/a/m1']).toEqual({ tab: 'diagram', selectedModel: 'app.Uno' });
  });

  it('reset limpia todo', () => {
    useSelectionStore.getState().patchService('dev/a', { openModuleKey: 'm1' });
    useSelectionStore.getState().reset();
    expect(useSelectionStore.getState().services).toEqual({});
  });
});
