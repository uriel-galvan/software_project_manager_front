import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useUiStore } from './uiStore';

describe('uiStore', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    useUiStore.setState({ message: null, healthFor: null, isSearchOpen: false, isMenuOpen: false, isLinkCopied: false });
  });
  afterEach(() => vi.useRealTimers());

  it('un aviso de éxito se cierra a los 3000 ms y uno de advertencia a los 4000 ms', () => {
    useUiStore.getState().notify('ok', 'success');
    vi.advanceTimersByTime(2999);
    expect(useUiStore.getState().message?.text).toBe('ok');
    vi.advanceTimersByTime(1);
    expect(useUiStore.getState().message).toBeNull();
    useUiStore.getState().notify('ojo', 'warning');
    vi.advanceTimersByTime(3999);
    expect(useUiStore.getState().message).not.toBeNull();
    vi.advanceTimersByTime(1);
    expect(useUiStore.getState().message).toBeNull();
  });

  it('un aviso nuevo reinicia el temporizador del anterior', () => {
    useUiStore.getState().notify('uno', 'success');
    vi.advanceTimersByTime(2000);
    useUiStore.getState().notify('dos', 'success');
    vi.advanceTimersByTime(2000);
    expect(useUiStore.getState().message?.text).toBe('dos');
  });

  it('el tema alterna, se estampa en el root y se guarda', () => {
    const attributes: Record<string, string> = {};
    const saved: Record<string, string> = {};
    vi.stubGlobal('document', { documentElement: { setAttribute: (key: string, value: string) => { attributes[key] = value; } } });
    vi.stubGlobal('window', { localStorage: { setItem: (key: string, value: string) => { saved[key] = value; } } });
    const before = useUiStore.getState().theme;
    useUiStore.getState().toggleTheme();
    const after = useUiStore.getState().theme;
    expect(after).not.toBe(before);
    expect(attributes['data-theme']).toBe(after);
    expect(saved['api-hub:theme']).toBe(after);
    vi.unstubAllGlobals();
  });

  it('abre y cierra el panel de salud, la búsqueda y el menú', () => {
    const ui = useUiStore.getState();
    ui.openHealthPanel('svc');
    expect(useUiStore.getState().healthFor).toBe('svc');
    ui.closeHealthPanel();
    ui.setSearchOpen(true);
    ui.setMenuOpen(true);
    expect(useUiStore.getState()).toMatchObject({ healthFor: null, isSearchOpen: true, isMenuOpen: true });
  });

  it('el aviso de enlace copiado se apaga solo', () => {
    useUiStore.getState().flashLinkCopied();
    expect(useUiStore.getState().isLinkCopied).toBe(true);
    vi.advanceTimersByTime(2000);
    expect(useUiStore.getState().isLinkCopied).toBe(false);
  });
});
