/**
 * Store de interfaz: tema, avisos, menú, búsqueda y panel de salud.
 *
 * Reemplaza los useState de `App` y los props que bajaban por `HubShell`: cualquier
 * pantalla abre un aviso o el panel de salud sin recibir callbacks.
 */
import { create } from 'zustand';
import type { SnackbarMessage, SnackbarSeverity, ThemeMode } from '@/types/ui';

const THEME_KEY = 'api-hub:theme';
const DURATION: Record<SnackbarSeverity, number> = { success: 3000, error: 3000, warning: 4000 };
const LINK_COPIED_MS = 2000;

function initialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  try {
    const stored = window.localStorage.getItem(THEME_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    // Ventana privada o almacenamiento bloqueado: se cae al tema del sistema.
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/** Se estampa en el root; los tokens hacen el resto. Persistir es una comodidad, no un requisito. */
function applyTheme(theme: ThemeMode): void {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-theme', theme);
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Almacenamiento bloqueado: el tema vale para esta sesión.
  }
}

interface UiState {
  theme: ThemeMode;
  message: SnackbarMessage | null;
  healthFor: string | null;
  isSearchOpen: boolean;
  isMenuOpen: boolean;
  isLinkCopied: boolean;
  toggleTheme: () => void;
  notify: (text: string, severity: SnackbarSeverity) => void;
  dismiss: () => void;
  openHealthPanel: (slug: string) => void;
  closeHealthPanel: () => void;
  setSearchOpen: (isOpen: boolean) => void;
  setMenuOpen: (isOpen: boolean) => void;
  flashLinkCopied: () => void;
}

let messageTimer: ReturnType<typeof setTimeout> | undefined;
let copiedTimer: ReturnType<typeof setTimeout> | undefined;

export const useUiStore = create<UiState>()((set, get) => ({
  theme: initialTheme(),
  message: null,
  healthFor: null,
  isSearchOpen: false,
  isMenuOpen: false,
  isLinkCopied: false,

  toggleTheme: () => {
    const theme: ThemeMode = get().theme === 'dark' ? 'light' : 'dark';
    applyTheme(theme);
    set({ theme });
  },

  notify: (text, severity) => {
    clearTimeout(messageTimer);
    set({ message: { id: Date.now(), text, severity } });
    messageTimer = setTimeout(() => get().dismiss(), DURATION[severity]);
  },
  dismiss: () => {
    clearTimeout(messageTimer);
    set({ message: null });
  },

  openHealthPanel: (slug) => set({ healthFor: slug }),
  closeHealthPanel: () => set({ healthFor: null }),
  setSearchOpen: (isOpen) => set({ isSearchOpen: isOpen }),
  setMenuOpen: (isOpen) => set({ isMenuOpen: isOpen }),

  flashLinkCopied: () => {
    clearTimeout(copiedTimer);
    set({ isLinkCopied: true });
    copiedTimer = setTimeout(() => set({ isLinkCopied: false }), LINK_COPIED_MS);
  },
}));

applyTheme(useUiStore.getState().theme);
